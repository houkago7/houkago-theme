# Houkago-sou Theme（ほうかご荘のテーマ）

Themes for the Claude desktop app, starring the seven residents of Houkago-sou (ほうかご荘). Choose a cream notebook, a sunset, a starry night, a blackboard or a lamp-lit page. The residents stand in the corner of the screen, and each look has a small, quiet animation. Houkago-sou is an original cast by houkago7.

[日本語の説明は下にあります](#日本語)

## What it does

- Changes the colors and background of the Claude **desktop app**. The terminal looks the same as before.
- Draws your messages as sticky notes held on with tape and sets the font family. No sound.
- A theme covers the whole window, split views included.
- Your choice is kept on your computer, so new sessions open with the same look, and your other open sessions switch to it within a few seconds.
- On a narrow window the residents shrink so all seven stay on screen. With animations turned off in your system settings, nothing moves.
- It only changes how the app looks. It reads none of your files, sends nothing over the network and calls no model.

## Install

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace**, enter `houkago7/houkago-theme`, then **Add plugin**.

At the prompt of a terminal session:

```
/plugin install houkago-theme --marketplace houkago7/houkago-theme
```

Answer `y` to add the marketplace, then pick a scope (the user scope is first).

From a shell:

```
claude plugin install houkago-theme --marketplace houkago7/houkago-theme
```

## Use

| Type | Look |
|---|---|
| `/kisekae note` | A cream grid notebook. A paper plane drifts across. |
| `/kisekae sunset` | An after-school sunset with the residents in silhouette. Crows fly by. |
| `/kisekae night` | A starry sky and a crescent moon, with shooting stars. Text is set in a serif font. |
| `/kisekae blackboard` | The residents drawn in chalk on a green blackboard. Chalk dust drifts. |
| `/kisekae lamp` | A dark notebook lit by a desk lamp. The light breathes and small motes float. |
| `/kisekae off` | Back to the app's own look. |
| `/kisekae font sans` (`serif`, `cursive`, `mono`, `auto`) | The font family (desktop app). `auto` keeps the look's own. |
| `/kisekae size large` (`medium`, `small`) | How tall the residents stand. |
| `/kisekae layout both` (`right`) | `right` puts everyone bottom-right, clear of the sidebar. `both` splits them between the two corners. |

At first the look is `note`, with font `auto`, size `medium` and layout `right`. `/kisekae` alone shows what is set now. Japanese words work too: `/kisekae 夜`, `/kisekae 文字 明朝`, `/kisekae 並び 両端`.

Examples:

- `/kisekae note`, then `/kisekae font cursive` for a handwritten notebook.
- `/kisekae sunset`, then `/kisekae size small` to keep the residents out of the way.
- `/kisekae blackboard`, then `/kisekae layout both` to spread the residents across both corners.

## If something looks wrong

- **`/kisekae` is not there**: check that the plugin is on under **Plugins**, then start a new session.
- **Nothing changes**: themes are drawn by the desktop app, not in a terminal.
- **Questions and problems**: open an issue at [github.com/houkago7/houkago-theme/issues](https://github.com/houkago7/houkago-theme/issues).

## Uninstall

`/kisekae off` removes the theme. To remove the plugin, open **Plugins** in the desktop app, or run:

```
claude plugin uninstall houkago-theme@houkago7
```

## License

The code is under the MIT License, except two files copied from the Claude Code mod kit. The Houkago-sou characters and their drawings are © houkago7, all rights reserved: use them only through this plugin. See [LICENSE](LICENSE).

---

## 日本語

ほうかご荘の 7 人が出てくる、Claude のデスクトップアプリのテーマです。方眼のノート・夕焼け・星空・黒板・夜のノートから選べます。7 人が画面の隅に立っていて、テーマごとに小さな動きがあります。ほうかご荘は houkago7 のオリジナルのキャラクターです。

### できること

- Claude の**デスクトップアプリ**の色と背景を変えます。ターミナルの見た目は変わりません。
- こちらのメッセージをテープで留めた付箋にし、文字の系統も変えます。音は出ません。
- テーマはアプリの画面全体（分割した画面も）にかかります。
- 選んだテーマはこのパソコンに覚えておくので、新しいセッションも同じ見た目で始まります。開いているほかのセッションも、数秒で同じ見た目に切り替わります。
- 画面が細いときは、7 人が全員収まるように小さくなります。パソコンの設定でアニメーションをオフにしていると、何も動きません。
- 変えるのは見た目だけです。あなたのファイルを読んだり、外に何かを送ったり、AI を呼んだりはしません。

### 入れ方

デスクトップアプリ: 入力欄の横の **＋** →**Plugins**→**Add marketplace** に `houkago7/houkago-theme` を入れて、**Add plugin**。

ターミナルの Claude Code なら、入力欄に:

```
/plugin install houkago-theme --marketplace houkago7/houkago-theme
```

マーケットプレイスを足すか聞かれたら `y`、次に入れる範囲を選びます（先頭のユーザー単位でかまいません）。

シェルからなら:

```
claude plugin install houkago-theme --marketplace houkago7/houkago-theme
```

### 使い方

| 打つもの | 見た目 |
|---|---|
| `/kisekae note` | クリーム色の方眼ノート。紙飛行機がゆっくり横切ります |
| `/kisekae sunset` | 放課後の夕焼けと 7 人の影絵。カラスが飛んでいきます |
| `/kisekae night` | 星空と三日月。流れ星が流れます。文字は明朝 |
| `/kisekae blackboard` | 緑の黒板に、チョークで描いた 7 人。チョークの粉が舞います |
| `/kisekae lamp` | スタンドの明かりに照らされた夜のノート。明かりがゆっくり息をして、光の粒が浮かびます |
| `/kisekae off` | アプリの見た目に戻す |
| `/kisekae font sans`（`serif`・`cursive`・`mono`・`auto`） | 文字の系統（ゴシック・明朝・手書き風・等幅・テーマのまま。デスクトップアプリ） |
| `/kisekae size large`（`medium`・`small`） | 7 人の大きさ |
| `/kisekae layout both`（`right`） | `right`＝みんな右下（サイドバーに隠れない）／`both`＝左下と右下に分ける |

最初は `note`・文字 `auto`・大きさ `medium`・並び `right` です。`/kisekae` だけ打つと、いまの設定が出ます。日本語でも打てます（`/kisekae 夜`・`/kisekae 文字 明朝`・`/kisekae 大きさ 小`・`/kisekae 並び 両端`）。

例:

- `/kisekae note` のあと `/kisekae font cursive` で、手書き風のノートに。
- `/kisekae sunset` のあと `/kisekae size small` で、7 人を小さめに。
- `/kisekae blackboard` のあと `/kisekae layout both` で、7 人を左右の隅に分けて。

### うまくいかないとき

- **`/kisekae` が出ない**: **Plugins** でこのプラグインがオンになっているか確かめて、新しいセッションを始めてください。
- **見た目が変わらない**: テーマが出るのはデスクトップアプリです（ターミナルでは出ません）。
- **質問・不具合**: [github.com/houkago7/houkago-theme/issues](https://github.com/houkago7/houkago-theme/issues) に書いてください。

### 外し方

`/kisekae off` でテーマを外せます。プラグインごと外すときは、デスクトップアプリの **Plugins** から外すか、次を打ちます。

```
claude plugin uninstall houkago-theme@houkago7
```

### ライセンスと絵の扱い

コードは MIT ライセンスです（Claude Code のモッド用キットから写した 2 つのファイルを除く）。ほうかご荘のキャラクターの絵の著作権は houkago7 にあり、このプラグインの中で使うためだけのものです（houkago7 の書面の許可がない限り、取り出し・再配布・改変はできません）。くわしくは [LICENSE](LICENSE)。
