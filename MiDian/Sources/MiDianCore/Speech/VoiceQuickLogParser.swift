import Foundation

public struct VoiceQuickLogParsed: Sendable, Equatable {
    public var vGrade: VGrade?
    public var result: ClimbResult?
    public var tagNames: [String]

    public init(vGrade: VGrade? = nil, result: ClimbResult? = nil, tagNames: [String] = []) {
        self.vGrade = vGrade
        self.result = result
        self.tagNames = tagNames
    }
}

public struct VoiceQuickLogParser: Sendable {
    public init() {}

    /// MVP: rule-based parsing.
    /// Examples:
    /// - "V5 完攀 动态换脚"
    /// - "v7 flash 甩腰"
    public func parse(_ text: String) -> VoiceQuickLogParsed {
        let normalized = text
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .lowercased()

        var parsed = VoiceQuickLogParsed()

        if let v = parseVGrade(normalized) {
            parsed.vGrade = v
        }

        parsed.result = parseResult(normalized)
        parsed.tagNames = parseTags(normalized)

        return parsed
    }

    private func parseVGrade(_ text: String) -> VGrade? {
        // v12+ / v12＋ / v12 plus
        if text.contains("v12+") || text.contains("v12＋") || text.contains("v12 plus") {
            return VGrade(nil)
        }

        // v0..v12
        let pattern = #"\bv(\d{1,2})\b"#
        guard let regex = try? NSRegularExpression(pattern: pattern, options: []) else { return nil }
        let range = NSRange(text.startIndex..<text.endIndex, in: text)
        guard let match = regex.firstMatch(in: text, options: [], range: range), match.numberOfRanges >= 2,
              let r1 = Range(match.range(at: 1), in: text),
              let value = Int(text[r1]), value >= 0, value <= 12 else {
            return nil
        }
        return VGrade(value)
    }

    private func parseResult(_ text: String) -> ClimbResult? {
        // Chinese
        if text.contains("flash") || text.contains("首攀") {
            return .flash
        }
        if text.contains("project") || text.contains("项目") {
            return .project
        }
        if text.contains("failed") || text.contains("失败") {
            return .failed
        }
        if text.contains("send") || text.contains("完攀") {
            return .send
        }
        return nil
    }

    private func parseTags(_ text: String) -> [String] {
        // MVP: fixed dictionary
        let tagDict: [String: [String]] = [
            "动态换脚": ["动态换脚", "换脚"],
            "甩腰": ["甩腰"],
            "后撤步": ["后撤步"],
            "侧拉": ["侧拉"],
            "跳抓": ["跳抓", "dyno"],
            "后脚钩": ["后脚钩", "heelhook", "heel hook"]
        ]

        var hits: [String] = []
        for (canonical, tokens) in tagDict {
            if tokens.contains(where: { text.contains($0.lowercased()) }) {
                hits.append(canonical)
            }
        }
        return hits
    }
}
