import Foundation

public enum ClimbDiscipline: String, Codable, CaseIterable, Sendable {
    case bouldering
    case topRope
    case lead
}

public enum ClimbResult: String, Codable, CaseIterable, Sendable {
    case send
    case flash
    case project
    case failed
}

/// V0...V12+ for MVP. Store as Int? with `nil` representing "12+".
public struct VGrade: Codable, Hashable, Sendable {
    public let value: Int?

    public init(_ value: Int?) {
        self.value = value
    }

    public var displayText: String {
        if let v = value { return "V\(v)" }
        return "V12+"
    }
}

// NOTE:
// SwiftData (@Model macro) cannot be compiled by SwiftPM CLI on macOS without the SwiftDataMacros
// plugin being available. We keep SwiftData models in a separate file that will be used by the
// Xcode app targets (iOS/watchOS). The SwiftPM package keeps domain types + parsers testable.
