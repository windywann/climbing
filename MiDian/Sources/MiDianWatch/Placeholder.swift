import Foundation
import MiDianCore

// watchOS target placeholder. UI target will live in Xcode app target.
public enum MiDianWatchPlaceholder {
    public static func hello() -> String {
        let parsed = VoiceQuickLogParser().parse("V5 完攀 动态换脚")
        return "MiDianWatch linked: \(parsed.tagNames.joined(separator: ","))"
    }
}
