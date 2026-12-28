<h1 align="center">Glance</h1>

<p align="center">
  <a href="https://glance-design.pages.dev/">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Open%20Glance-4f8cff?style=for-the-badge&labelColor=ff8a3d" alt="Open Glance" height="48">
  </a>
</p>

<p align="center">
  <a href="https://glance-design.pages.dev/">
    <img src="Glance%20screenshot.png" alt="Glance app: click to open" width="100%">
  </a>
</p>

<p align="center"><b>Click the picture or the button to open the app.</b></p>

---

## What is Glance?

**Glance** is a free website that tells you if your design reads the way you meant it to. All you need is a screenshot: no account, no plugin, nothing to install.

Every designer decides what people should notice first, second and third. Glance checks whether that's what actually happens. It does two things:

1. **Compares what you want people to see with what they'll actually see.** Box the important parts of your design and put them in the order you *want* people to notice them. Glance predicts the order the design *really* pulls the eye and gives you a **hierarchy match score** from 0 to 100.
2. **Tells you how to fix it.** For every element that's out of place, Glance says why, like "it's 21× smaller than the hero image" or "it's nearly colorless", and what to change.

## Features

### Hierarchy check
- **Auto-find elements**: tap **✨ Auto-find elements** and Glance boxes the main headings, images, buttons and text blocks for you. It also guesses what each one is (Headline, Button, Image, Text, Logo, Nav link or Badge) and names it for you. Rename them, delete the ones you don't need, and put them in order. If something important *isn't* found, that's a clue it doesn't stand out
- **Box what matters**: drag on the design to draw a box around a button, headline, image or anything else. Type a name for it in the list on the right
- **Set your order**: the list order is the order you want people to notice things. Drag a row by its **⠿** handle to move it, or use the **↑** and **↓** buttons
- **Match score**: a score from 0 to 100, colored green (reads the way you meant), yellow (close) or red (very different)
- **Side-by-side lists**: *You intended* next to *People will likely see*
- **Share of attention**: bars show how much of the eye's pull each element gets. Your #1 is blue, so you can see at a glance whether it really leads
- **Fighting for attention**: if your top two elements pull almost equally, Glance warns you that nothing clearly leads
- **Two numbers on every box**: blue is your intended order, orange is the order people will likely notice it
- **Colored boxes**: green means on target, yellow means off by one, red means way off
- **Move and resize boxes**: drag a box to move it. Click a box to select it, then drag one of its four corner handles to make it bigger or smaller. Click a box and press **Delete** to remove it
- **Contrast check**: every element shows its contrast ratio, colored green (passes WCAG AA for text, 4.5:1), yellow (only OK for large text and buttons, 3:1) or red (fails)
- **Zoom in**: scroll on the design, or use the **−** **100%** **+** buttons, to zoom in on small details. Hold **Space** and drag to move around. Tap **100%** (or press **0**) to fit it back to the screen
- **Undo**: tap **Undo** or press **Ctrl+Z** (**⌘+Z** on Mac) to take back the last change

### Versions
- **Check your fix**: changed your design? Load the new screenshot and Glance keeps your boxes, so you don't have to draw them again
- **Score history**: every version is listed with its score and how much it went up or down, like *v1 · 0* then *v2 · 100 (+100)*
- **Compare versions**: tap **Compare versions** to see this version and the one before it side by side, each with its own boxes and score. It works with every view, so you can watch the gaze path change from the old design to the new one
- **Flip between versions**: tap any version to see it again with its own boxes
- Untick **Keep my boxes when I load a new version** to start fresh with a different design

### Fixes
- **Why it's out of place**: for each element that reads too late, Glance compares it with the element stealing its attention and points to the biggest gaps:

  | Problem | What Glance tells you |
  |---|---|
  | Too small | "It's 21.2× smaller than “Hero illustration”. Make it larger or give it more space." |
  | Low contrast | "Its strongest contrast is 1.6:1 against 4.8:1…", plus a warning if it's under the 3:1 accessibility minimum |
  | No color | "It's nearly colorless. Give it a vivid accent color that nothing else uses." |
  | Too low on the page | "Move it up, or closer to where the eye lands first." |
  | Something else is too loud | "Or quiet the competition: desaturate, shrink, or lower the contrast of …" |

- **Attention thieves**: elements that read *earlier* than you planned get flagged too, with the reason (largest, most colorful, highest contrast, near the top)
- **Below the fold**: for tall, full-page screenshots, a purple dashed line shows where a laptop's first screen ends. If one of your top 3 elements is below it, Glance warns you that people have to scroll to see it. Drag the line to match your own screen size
- **Unlabeled hotspots**: if something you didn't box is grabbing attention, Glance circles it with a dashed red line so you can box it or tone it down

### Ways to look at your design
- **Attention heatmap**: red and yellow show where eyes go first, blue shows where they don't
- **Gaze path**: numbered dots show the 7 places the eye will most likely land in the first few seconds, in order, with lines showing how it moves between them. It plays like an animation. If your most important element never gets a dot, people may never look at it
- **Squint**: blurs the design the way designers squint at a screen, so only the big shapes and colors show
- **Grayscale**: checks that your hierarchy still works without color
- **Color blindness**: pick from the **Color blindness…** menu to see the design as people with protanopia, deuteranopia or tritanopia see it
- **1-second test**: counts down 3, 2, 1, flashes your design for one second, then asks *What did you notice first?* and shows what Glance predicted. Try it on a friend who hasn't seen the design
- **Copy report**: copies the score, both orders and every fix as plain text, ready to paste into Slack, an email or a design review
- **Export PNG**: saves your design with all the boxes and numbers on it (works when you open `index.html` yourself)

### Easy to use
- **Fold-away sections**: click any heading on the right side (Mark what matters, How it actually reads, Fixes, Versions, Saved designs, About) to open or close it. Closed sections still show a quick summary, like *Score 0* or *2 to fix*, and Glance remembers which ones you left open
- **Tidy toolbar**: actions on the top row, and all the views plus zoom in one bar underneath
- **Three ways to add a design**: tap **Upload**, drag and drop an image, or paste a screenshot with **Ctrl+V** (**⌘+V** on Mac)
- **Demo included**: tap **Try the demo** to load a sample travel website whose sign-up button gets lost (score 0). Then tap **Load the fixed version of the demo** to see the same page with a bold button and a calmer picture score 100
- **Private**: your images never leave your device
- **Add to picture**: put text, buttons, boxes and circles right on top of your design. Drag them around, resize them, type the words, and pick colors (including colors taken from your own design). Each thing you add gets a box in your list, so the score updates as you go. **Save picture** downloads the clean design, without boxes or heatmap
- **Tutorial**: the first time you visit, Glance offers a 1-minute tutorial that highlights each button, one at a time, with a note next to it saying what it does. Replay it any time with the **Tutorial** button. It's only offered once per browser
- **Help and shortcuts**: tap **?** (or press **?**) for a quick how-to and the keyboard shortcuts. Press **1** to **9** to switch views (9 is the Pro layout map), **Esc** to deselect a box
- **Remembers your work**: close the tab or reload, and your design and boxes come back
- **Works on phones**: the design fills the screen width, the toolbar scrolls sideways, and you can draw boxes with your finger
- **Looks good when shared**: send the link in a chat or post it, and it shows a preview picture and description. It also has its own icon in your browser tab
- **Light and dark mode**: follows your phone or computer's setting

## Glance Pro

Everything above is free. **Glance Pro** is a one-time **$5** upgrade (no subscription) that adds:

- **Layout map**: purple boxes show where your header, title, text, button and picture should go, with arrows from where they are now and a list of what to move. It uses your order and common page layouts, for computer or phone screens
- **PDF report**: a clean report with your own name or studio on it, your match score, the marked-up design, the heatmap, the gaze path, the layout map and every fix, ready to send to a client
- **Saved designs**: keep as many designs as your browser has room for, with their boxes, and open any of them again. Free remembers your latest one
- **All views**: your design, heatmap, gaze path, squint, grayscale, color blindness views and layout map together in one picture

Pro buttons are gold. They show a 🔒 until you turn Pro on.

**To turn it on:** tap **⭐ Go Pro**, tap **Buy now** to get it on [Gumroad](https://apikeys.gumroad.com/l/glance-pro), then paste the license key from your receipt. The same key works on your other devices. Glance then offers a 1-minute tour of how everything works. You can take it again from **⭐ Pro**.

## How to use it

1. Open **[Glance](https://glance-design.pages.dev/)**, or download `index.html` and open it in your browser.
2. Take a screenshot of your design and paste it in, or tap **Upload**.
3. Tap **✨ Auto-find elements**, or drag a box around each element yourself, and name them.
4. Put them in the order you want people to notice them, using **↑** and **↓**.
5. Read your **match score** and the **Fixes** list.
6. Change your design, paste the new screenshot, and watch the score in **Versions**.
7. Tap **Copy report** to share the results with your team.

> **Tip:** Box between 3 and 6 elements. Fewer than 2 can't be compared, and too many makes the order hard to read.

## How it works

Glance is a single web page with no account. Your designs are never sent anywhere. The website sends cookie-free visit statistics to Cloudflare, and a Pro license key is sent to check it with Gumroad.

- **Predicting attention**: Glance looks at what catches the eye before you start reading. It measures how much each spot's color and brightness stand out from what's around it, at small, medium and large sizes, how rare that color is on the page, and how much text and fine detail is packed into each area (people are drawn to words). It adds a small boost for the center and top-left, where people tend to look first
- **Gaze path**: starts at the strongest spot, then repeatedly jumps to the next strongest spot it hasn't visited. Short hops are slightly preferred, like real eye movements
- **Ranking elements**: each box gets a "visual weight" from how strongly it stands out and how big it is, and the boxes are sorted by weight
- **Match score**: compares your order with the predicted order. 100 means identical, 0 means completely reversed
- **Contrast**: measured with the same formula as the WCAG accessibility guidelines, from the darkest and lightest parts of each element
- **Finding elements**: Glance traces edges, joins letters into words and lines, and keeps the blocks that stand out most. Only one item from a row of look-alikes (like nav links) is kept
- **Saving**: your latest design and boxes are saved in your own browser (localStorage), and Pro's saved designs are kept there too (IndexedDB). Your designs aren't sent anywhere
- **Pro**: `functions/api/license.js` is a small Cloudflare Pages Function that asks Gumroad whether a license key is real and hasn't been refunded
- **Color blindness views** use the Machado (2009) color vision model
- **It's a prediction, not eye tracking**: it's fast and usually right about the big picture, but test important designs with real people too

## Built with

- HTML, CSS and JavaScript in a single page, with no libraries, hosted on Cloudflare Pages
- The HTML Canvas API for image processing and drawing

## Website

Glance is published to **[glance-design.pages.dev](https://glance-design.pages.dev/)** by the **Deploy site to Cloudflare Pages** workflow every time `main` changes. It needs two repo secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (*Settings → Secrets and variables → Actions*). The token needs the **Cloudflare Pages: Edit** permission.

## Policies

[Privacy Policy](https://glance-design.pages.dev/privacy) · [Cookie Policy](https://glance-design.pages.dev/cookies) · [Terms and Conditions](https://glance-design.pages.dev/terms)

If Glance starts saving or sending something new, update `privacy.html` and `cookies.html` too.

## Author

Made by **Aditya Srivastava**. All rights reserved. See [LICENSE](LICENSE).
