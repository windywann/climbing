// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MiDian",
    platforms: [
        .iOS(.v17),
        .watchOS(.v10)
    ],
    products: [
        .library(name: "MiDianCore", targets: ["MiDianCore"]),
        .library(name: "MiDianWatch", targets: ["MiDianWatch"])
    ],
    targets: [
        .target(
            name: "MiDianCore",
            path: "Sources/MiDianCore"
        ),
        .target(
            name: "MiDianWatch",
            dependencies: ["MiDianCore"],
            path: "Sources/MiDianWatch"
        ),
        .testTarget(
            name: "MiDianTests",
            dependencies: ["MiDianCore"],
            path: "Tests/MiDianTests",
            sources: []
        )
    ]
)
