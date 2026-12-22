// Local macOS helper. Secrets travel through the controlling terminal (set), stdin
// (import) or a dedicated pipe (read). No key material on argv, stdout or stderr.
import Foundation
import Security

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

func check(_ status: OSStatus) {
    if status == errSecItemNotFound { exit(2) }
    if status == errSecDuplicateItem { exit(3) }
    if status != errSecSuccess {
        fail("Keychain refused the operation (\(status)). Check access and unlock your login keychain.")
    }
}

let args = CommandLine.arguments
guard args.count == 3 else { fail("Use npm run keys -- help") }
let action = args[1], name = args[2]
let service = "com.neb636.kaylee-gamepack"
let label = "Gamepack — \(name)"
let item: [CFString: Any] = [
    kSecClass: kSecClassGenericPassword, kSecAttrService: service, kSecAttrAccount: name
]
// Scope both searches and writes to the same local keychain.
var defaultChain: SecKeychain?
check(SecKeychainCopyDefault(&defaultChain))
guard let chain = defaultChain else { fail("No default keychain.") }
var query = item
query[kSecMatchSearchList] = [chain]

func newValue() -> Data {
    let value: Data
    if action == "set" {
        var bytes = [CChar](repeating: 0, count: 4097)
        guard readpassphrase("New \(name) (hidden): ", &bytes, bytes.count, RPP_REQUIRE_TTY) != nil else {
            fail("Run set in an interactive terminal.")
        }
        value = Data(bytes: bytes, count: bytes.prefix { $0 != 0 }.count)
    } else {
        value = FileHandle.standardInput.readDataToEndOfFile()
    }
    guard (1...4095).contains(value.count), value.allSatisfy({ (33...126).contains($0) }) else {
        fail("Expected a nonempty single key without spaces.")
    }
    if name == "VITE_POSTHOG_KEY" && (!value.starts(with: "phc_".utf8) || value.count <= 4) {
        fail("Use the public phc_ project token.")
    }
    return value
}

switch action {
case "status":
    query[kSecReturnAttributes] = true
    var result: CFTypeRef?
    check(SecItemCopyMatching(query as CFDictionary, &result))
case "read":
    var info = stat()
    guard fstat(3, &info) == 0, [S_IFIFO, S_IFSOCK].contains(info.st_mode & S_IFMT) else {
        fail("Missing credential pipe.")
    }
    query[kSecReturnData] = true
    var result: CFTypeRef?
    check(SecItemCopyMatching(query as CFDictionary, &result))
    guard let data = result as? Data else { fail("Missing credential data.") }
    try FileHandle(fileDescriptor: 3).write(contentsOf: data)
case "set", "import":
    let data = newValue()
    var addition = item
    addition[kSecUseKeychain] = chain
    addition[kSecAttrLabel] = label
    addition[kSecValueData] = data
    if name != "VITE_POSTHOG_KEY" {
        // An empty list trusts no app implicitly, including the helper itself.
        // A nil list would silently trust every invocation of this binary.
        var access: SecAccess?
        check(SecAccessCreate(label as CFString, [] as CFArray, &access))
        guard let acl = access else { fail("Cannot set Keychain permissions.") }
        addition[kSecAttrAccess] = acl
    }
    let status = SecItemAdd(addition as CFDictionary, nil)
    if status == errSecDuplicateItem && action == "set" {
        check(SecItemUpdate(query as CFDictionary, [kSecValueData: data] as CFDictionary))
    } else {
        check(status)
    }
case "remove":
    check(SecItemDelete(query as CFDictionary))
default:
    fail("Unknown Keychain operation.")
}
