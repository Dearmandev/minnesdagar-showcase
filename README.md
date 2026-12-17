<img src="assets/minnesdagar-icon.png" alt="Minnesdagar app icon: a gold M inside a ring of the seven weekday colours" width="96" align="right">

# Minnesdagar — showcase

> A picture diary for an iPad that helps a young person look back on their day. Staff AirDrop photos, the app files them by date in a colour-coded Swedish calendar, and it reads the captions aloud in a natural Swedish voice. **Nothing ever leaves the device.**

**Status:** Alpha. The first build is done and is being tested by the assistance team and family.

**[▶ Try the clickable demo](https://dearmandev.github.io/minnesdagar-showcase/demo/)**. It works like the app. Tap a day, open a picture, type a caption and hear it read aloud, add your own pictures, then press Titta. The pictures are made up and star Moppe, Long Arm Creative's cat.

![Clicking through the Minnesdagar demo](assets/minnesdagar-demo.gif)

*This repository is a write-up of the design. The app code is private for now.*

## The problem

A personal assistance team in Sweden used a free iPad app to keep a picture diary with the young person they support. Every day, assistants took photos on their phones, sent them to the iPad, put them in order and wrote a line about each one. At the end of the day they looked back through it together. Then the app stopped being supported, and nothing they could find did the same job without sending photos of a child to someone's cloud.

![The calendar with a day open, sample with made-up pictures](assets/minnesdagar-calendar.png)
*The month in the Swedish weekday colours, with the chosen day on the left. Every picture here is made up.*

![Typing a caption in the demo](assets/minnesdagar-caption.png)
*Type a caption and press Läs upp. In the demo, the app's own Swedish voice runs inside the browser, and nothing is sent anywhere.*

## How it works

```mermaid
flowchart LR
    P[Assistants' iPhones] -->|AirDrop| L[iPad Photos]
    L -->|new photos only,<br/>never from iCloud| A[Minnesdagar]
    A --> F[(Encrypted, on device,<br/>no backup, no GPS)]
    A --> C[Calendar by capture date]
    C --> T[Titta: big pictures,<br/>captions read aloud]
    A -.->|offer to delete<br/>the originals| L
```

- **AirDrop is the trigger.** iPadOS puts AirDropped photos in Photos. Minnesdagar picks up anything new when it opens, copies it in, strips the location and files it by the date it was taken. It then offers to delete the originals so the photos live in one place only.
- **A calendar the young person already knows.** ISO week numbers and the Swedish pedagogical weekday colours, from green Monday to red Sunday.
- **Titta (look).** A calm, locked view with one big picture at a time, the caption in large text, and four big buttons. You leave it by holding a button for two seconds, so a stray tap doesn't close it. It ends with "Det var din dag. Vad vill du göra nu?" ("That was your day. What do you want to do now?").
- **Captions read aloud.** The app has its own Swedish neural voice built in, so it needs no download, no internet and no settings. Staff can also record a caption in their own voice.

![Titta, the viewing mode](assets/minnesdagar-titta.png)
*Titta: one picture at a time, read aloud, with big buttons and nothing to get lost in.*

## Built for different abilities

Minnesdagar is meant to be used by people with very different abilities: the young person, their assistants and their family. Accessibility was part of the design from the first sketch.

- **Hear it, don't just read it.** Every caption can be read aloud by a natural Swedish voice built into the app. Staff can also record a caption in their own voice, which plays first. The reading speed is adjustable.
- **Big, forgiving controls.** In Titta, the four buttons are large enough for hands that find small targets hard. Closing needs a two-second hold, so a stray tap never throws anyone out.
- **Colour plus words.** The weekday colours are always paired with the weekday name and the date, so nothing relies on colour alone.
- **VoiceOver throughout.** Every control has a Swedish label. A calendar day reads as, for example, "torsdag 17 december, idag, 4 bilder", and a photo as "Bild 2 av 4" followed by its caption. Reading aloud and moving a photo to the bin are available as VoiceOver actions.
- **Text that grows.** All text follows the iPad's text size setting.
- **A calm pace.** Titta can play the whole day by itself, with an adjustable pause between pictures, and ends with a gentle closing card.

## Design decisions

- **No network code at all.** The photos are of a child and are kept as part of a care service in Sweden, which makes them sensitive personal data under GDPR. The simplest way to protect it is for the app never to be able to send it anywhere. Photos are encrypted on the device and left out of iCloud backup.
- **A voice that "just works".** The built-in iPad voice for Swedish sounded robotic, and the better voices need a download hidden deep in Settings. So the app ships its own voice: Piper's Swedish NST model, trained by KBLab at the National Library of Sweden on public-domain data, running on the device through sherpa-onnx. A native Swedish speaker picked the reading speed by ear, 1.10× normal.
- **Built for the hardware schools actually have.** It runs on iPadOS 16, which reaches back to the 2017 iPad. It's landscape only on the iPad and has a compact portrait layout on the iPhone, so staff and families can try it on their own phones.
- **Legal research before code.** Swedish data protection, social care confidentiality and accessibility law shaped the design. The person who runs the care service is the data controller, and the app is built to make their impact assessment easy to write.
- **Weekday colours are not branded.** Long Arm Creative's palette frames the app, but the calendar colours are the ones the young person learned at school.

## Honest limitations

- The demo downloads the voice once (about 75 MB) before it can read a caption you've typed. The demo captions are pre-recorded, so they play straight away.
- It hasn't been used for daily life yet. Testing with the team is just starting.
- Without a paid Apple Developer account, testers install it with a free Apple Account, and the app has to be renewed every 7 days. The long-term route is for the care provider to distribute it through their device management.
- Minnesdagar doesn't have a week view or video yet.

## Lesson

Start with the person at the end of the chain. Every decision got easier once the question was "what does the young person see and hear?" rather than "what does the iPad allow?"

---
Part of [Long Arm Creative](https://longarmcreative.com).

© 2026 Christina Dearman. All rights reserved. No licence is granted to reuse this material.
