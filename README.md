# IOAI 2027 study dashboard

Your learning dashboard for IOAI 2027 (Singapore, 4 to 10 July 2027).
It is plain HTML, CSS and JavaScript: nothing to install, no account. Your progress is saved in your browser.

## What it does

- **IOAI is the main quest.** It has lessons from AI basics to computer vision, each in eight stages: plain words, intuition, an example, the maths, technical detail, real uses, a simple quiz and a hard quiz.
- **Round 1 course** (Lessons → Round 1 course). The national Round 1 syllabus is in its own order, and every subtopic shows what the round asks. Revise has a printable Round 1 sheet.
- **Labs.** Hands-on widgets inside lessons, each with challenges:
  - convolution, pooling, gradient descent and learning rate;
  - k-NN, the ROC curve and thresholds;
  - activation functions, k-means and logistic regression.
- **Play** (under Revise):
  - a daily challenge of five questions, with combos and a streak;
  - term match against the clock.
- **XP and a medal track.**
  - XP and levels reward real work.
  - Bronze, Silver and Gold (on the IOAI 2027 page) are real standards: Round 1 understood, then Round 1 mastered, then the whole written syllabus mastered with a full mock exam at 85%.
- **Side quests: IOI and IBO.**
  - IOI (Potsdam, September 2027) and the International Biology Olympiad (Warsaw, July 2027) get a small share of the week. You set the share in Settings.
  - Both are built from their official syllabuses.
  - Anything IOAI already teaches is learned in the IOAI lesson.
- Spaced revision, a mistakes notebook, timed mock exams, a planner with a calendar, and progress tracking.

## Use it on your computer

1. Unzip `ioai-dashboard.zip`.
2. Open the `ioai-dashboard` folder and double-click `index.html`.

That's all. It opens in your browser and works offline (with no internet, a system font replaces the custom fonts).

Progress belongs to the browser you use. To move it to another browser or computer:
Settings → Export progress, then Settings → Import a backup on the other one.

## Put it online (optional, free)

**GitHub Pages**
1. Make a free account at github.com and create a new public repository, for example `ioai-dashboard`.
2. In the repository, click "Add file" → "Upload files". Drag in everything inside the `ioai-dashboard` folder
   (index.html plus the css, js and data folders), then click "Commit changes".
3. Open Settings → Pages. Under "Build and deployment" choose "Deploy from a branch", branch `main`, folder `/ (root)`, and Save.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io/ioai-dashboard/`.

**Vercel**
1. Sign in at vercel.com with your GitHub account.
2. "Add New" → "Project", import the repository, choose Framework preset "Other", leave the build command empty, and deploy.

Each browser keeps its own progress; the website itself stores nothing.

## What's inside

- `index.html`: the page
- `css/app.css`: all styles (dark by default; light theme in Settings)
- `js/`: the app code
- `data/curriculum.js`: levels, topics, syllabus tags, recommended order, milestones
- `data/resources.js`: learning links, labelled Beginner, Advanced or Official
- `data/exercises.js`: practical coding exercises
- `data/lessons-*.js`: the lesson text, kept separate from the code
- `data/round1.js`: the Round 1 course; `data/sidequests.js`: IOI and IBO
- `js/game.js`, `js/views-play.js`, `js/labs.js`: XP, medals, Play and the labs

## Adding a level later

Write a new `data/lessons-*.js` file in the same format (described at the top of `data/lessons-level0-a.js`),
using the topic ids from `data/curriculum.js`, and add a `<script>` line for it in `index.html` with the other lesson files.
