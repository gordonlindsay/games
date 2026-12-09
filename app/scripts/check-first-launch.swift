// Check what the first-time player can actually see on a clean iPhone simulator.
import Foundation
import ImageIO
import Vision

let snapshot = URL(fileURLWithPath: CommandLine.arguments[1])
// Some simulator runtimes save a landscape app in the display's physical orientation.
for orientation: CGImagePropertyOrientation in [.up, .right, .left] {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["en-GB"]
    let handler = VNImageRequestHandler(url: snapshot, orientation: orientation)
    try handler.perform([request])
    let labels = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string.lowercased() }
    let text = labels.joined(separator: " ")
    let choices = ["mini", "junior", "adult"].filter { text.contains($0) }
    if text.contains("age group") && choices.count >= 2 {
        print("First-launch setup is visible: \(choices.joined(separator: ", ")).")
        exit(0)
    }
    if !labels.isEmpty { print("Visible text: \(labels.prefix(18).joined(separator: " | "))") }
}
exit(1)
