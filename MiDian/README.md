# MiDian (觅点)

Core logic package for the MiDian iOS/watchOS app.

## What’s included (MVP scaffold)
- Domain types: `ClimbDiscipline`, `ClimbResult`, `VGrade`
- Rule-based voice quick log parser: `VoiceQuickLogParser`
- Placeholder watch target module: `MiDianWatch`

## How to build
```bash
cd MiDian
swift build
```

## Next (in Xcode)
1. Open Xcode → File → Add Package Dependencies…
2. Select this folder `MiDian/`
3. Create iOS App target named "觅点" with bundle id `com.midian.hold`
4. Link target with `MiDianCore`

Then we will add:
- SwiftData models (in app target)
- HealthKit workout session manager (watchOS app target)
- SwiftUI screens: Quick Log / Logbook / Insight
