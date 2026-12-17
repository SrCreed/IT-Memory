# IT Memory

A memory card game about Information Technology, built with HTML, CSS and JavaScript.

🎮 **Play it here:** https://srcreed.github.io/IT-Memory/

## Features
- Three difficulty levels: IT Support, Programmer, Data Engineer
- Attempts counter that gets stricter as difficulty rises
- Hidden extreme mode, unlocked after completing all levels

## Built with
- HTML
- CSS
- JavaScript

Educational Game Planning Sheet + Simplified GDD
Game Name:
IT Memory
Target Audience:
9th grade students (final year of Middle School), around 14 to 16 years
old, who are beginners in IT. It also works for first-year high school
students with no prior IT background.
Technical Concept Addressed:
Basic IT vocabulary: computer hardware (peripherals and internal
components), programming and web languages, operating systems, and
databases (SQL).
Pedagogical Objective:
By the end of the game, players should be able to:
• Recognize the names and visual representations of common computer
components (e.g., motherboard, RAM, SSD, processor, power supply)
• Tell apart devices that people use every day (keyboard, mouse,
monitor, printer) from the parts inside the computer
• Identify popular programming and web languages (HTML, JavaScript,
Java, PHP, C, C++, SQL) and the front-end / back-end concepts
• Recognize the main operating systems (Windows, Linux, macOS)
• Build the habit of connecting technical vocabulary to everyday
technology, while training memory and attention
Main Mechanics:
A memory (matching pairs) game. All cards start face down. The player
flips two cards per turn: if they show the same item (icon + name), the
pair stays revealed; if not, both flip back after a short delay.
• Four difficulty levels, each named after an IT career:
 1. IT Support (easy): 8 cards, 4 pairs. Peripherals: printer, mouse,
keyboard, monitor.
 2. Programmer (medium): 16 cards, 8 pairs. Computer components:
motherboard, power supply, RAM, HD/SSD, case, processor, cooler,
graphics card.
 3. Data Engineer (hard): 24 cards, 12 pairs. Programming and
systems: PHP, HTML, JavaScript, Java, C, C++, front-end, back-end,
Linux, Windows, macOS, SQL.
 4. Systems Architect (extreme): 48 cards, 24 pairs. Mixes all items
from the previous levels. It is unlocked only after the player wins the
other three.
• Limited attempts: each level allows a maximum number of wrong
matches (number of pairs × a factor that gets stricter at higher levels:
10, 16, 18 and 42 attempts). Running out of attempts ends the game.
• Timer: counts the time of each round and is shown on the win screen.
• Progress: completed levels are marked and saved in the browser, and
the extreme level unlocks automatically.
Narrative (if any):
The player starts a career in technology. They begin as an IT Support
technician, are promoted to Programmer, then Data Engineer, and finally
reach Systems Architect. Each level is a promotion: the harder the
board, the higher the position. Finishing the last level means completing
the whole career path.
Suggested Visual Style:
2D, flat and minimalist with an IT theme. Light background, dark navy
text, and card backs that look like a green circuit board with golden
details. Card faces use emoji icons with a text label. Sora font, large
readable text, and smooth card-flip animation (disabled for users who
prefer reduced motion).
Target Platform:
Web browser on PC, tablet or smartphone, with no installation, so it runs
in school computer labs. Responsive layout (the board adapts to small
screens).
Necessary Resources:
• Code: HTML5, CSS3 and JavaScript only, no engine or external library
• Art: emoji icons for the card faces and CSS-drawn circuit-board card
backs (no image files needed)
• Font: Sora (Google Fonts)
• Storage: browser localStorage to save completed levels
• Optional for future versions: sound effects (flip, match, error) and
background music
Basic Description of Screens:
1. Main screen (game screen): title, instructions, level buttons,
scoreboard (attempts left, time, pairs found, Restart button) and the
card board
2. Level selection bar: four buttons showing the number of cards, a
check mark on completed levels, and the extreme level shown as locked
until the other three are won
3. Win screen (pop-up): message, attempts used, time, and buttons
Next difficulty and Play again
4. Game over screen (pop-up): shows how many pairs were found and a
Try again button
Examples of Interactions:
• Mouse/touch: click or tap a card to flip it, and click level buttons to
choose the difficulty
• Keyboard: all cards and buttons are real buttons, so Tab moves
between them and Enter or Space activates them
• Feedback: the card flips with an animation, matched pairs turn green,
the attempts counter turns red when only 3 or fewer remain, and
pop-ups show the result
• Accessibility: each card has a text description for screen readers
