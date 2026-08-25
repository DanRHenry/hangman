import { allowedCharacters } from "./allowedcharacters.js";
import { wordList } from "./wordlist.js";

// console.log("dictionary: ",dictionary)
let showdef = false;
const gameplayLetters = document.getElementById("gameplayLetters");
const emptyLetters = document.getElementsByClassName("emptyLetters");
const gallows = document.getElementById("gallows");
const usedLetterSection = document.getElementById("usedLetterSection");
const buttons = document.getElementsByTagName("button");
const inputField = document.getElementById("inputField");


let word;

for (let button of buttons) {
  button.addEventListener("click", selectRandomWord);
}

function selectRandomWord() {
  showdef = true;
  const category = wordList[this.id];
  const randomNum = Math.floor(Math.random() * category.length);
  // console.log(randomNum)
  if (Number(category[randomNum])=== "NaN") {
    console.log(category[randomNum])
  word = category[randomNum].toLowerCase();
  } else {
    // console.log(randomNum)
    // console.log(wordList)
    // console.log(this.id)
    // console.log(category)
    // console.log(category[randomNum])
    //     console.log(category[randomNum])

    word = category[randomNum].toString()
  }

  // console.log(word)
  document.removeEventListener("keypress", handleSubmitStartingWord);

  for (let button of buttons) {
    button.removeEventListener("click", selectRandomWord);
  }

  document.addEventListener("keypress", checkWord);
  placeEmptySpaces(word);
  addTextField();
}


let usedPile = [];

// const server = `http://127.0.0.1:5500/client`;
const server = `https://danhenrydev.com/projects/hangman/client`;

inputField.value = "hello";

// console.log(inputField.value)
// document.addEventListener("readystatechange", () => {
//   console.log(inputField.value)
//   inputField.click()})

document.addEventListener("keypress", handleSubmitStartingWord);

function placeEmptySpaces(word) {
  document.getElementById("wordEntry").remove();
  document.getElementById("categories").remove();
  console.log(typeof word, word)
  if (typeof word !== "number") {
  for (let i = 0; i < word.length; i++) {
    const emptyLetter = document.createElement("span");
    emptyLetter.className = "emptyLetters";
    document.getElementById("gameplayLetters").appendChild(emptyLetter);
    if (word[i] === " ") {
      emptyLetter.style.borderTop = "0";
      emptyLetter.style.borderBottom = "0";
    }
  }
}

  // This should bring up the keyboard on mobile
  inputField.click();
  // console.log(inputField.value)
}

async function checkInputAgainstWord(word, key) {
  if (word.includes(key)) {
    for (let i = 0; i < word.length; i++) {
      if (word[i] === key) {
        usedPile.push(key);
        emptyLetters[i].textContent = key;
      }
    }

    let playedWord = "";
    for (let i = 0; i < emptyLetters.length; i++) {
      playedWord += emptyLetters[i].textContent;
    }

    let checkWord = "";
    for (let i = 0; i < word.length; i++) {
      if (word[i] !== " ") {
        checkWord += word[i];
      }
    }

    if (playedWord === checkWord) {
      setTimeout(() => {

        createEndGameContent();
        alert("Congratulations! You Win!");
      }, 500);
    }
  } else {
    if (!usedPile.includes(key)) {
      usedPile.push(key);

      const usedLetter = document.createElement("span");
      usedLetter.className = "usedLetters";
      usedLetter.textContent = key;

      usedLetterSection.appendChild(usedLetter);

      let prevNum = gallows.src[gallows.src.length - 5];

      const newNum = `${server}/media/${+prevNum + 1}.png`;
      if (+prevNum + 1 < 7) {
        gallows.src = newNum;
      } else if (+prevNum + 1 === 7) {
        gallows.src = newNum;
        for (let i = 0; i < word.length; i++) {
          emptyLetters[i].textContent = word[i];
        }
        document.removeEventListener("keypress", checkWord);

        createEndGameContent();

        alert("Game Over");
        setTimeout(() => {}, 2000);
      }
    }
  }
}

function handleSubmitStartingWord(event) {
  const wordEntry = document.getElementById("wordEntry");

  word = wordEntry.value;
  console.log(typeof word)
  // console.log(word)
  for (let i = 0; i < word.length; i++) {
    if (!allowedCharacters.includes(word[i].toLowerCase())) {
      return;
    }
  }

  const key = event.key.toLowerCase() || event.keyCode;
  if (key === "enter" && word.length > 0) {
    document.removeEventListener("keypress", handleSubmitStartingWord);

    document.addEventListener("keypress", checkWord);
    addTextField();
    placeEmptySpaces(word);
  }
}

function addTextField() {
  const textField = document.createElement("input");
  textField.id = "inputField";
  textField.autocomplete = "off";
  textField.autofocus = true;
  document.getElementById("gameplayLetters").after(textField);
}

function checkWord(event) {
  const key = event.key.toLowerCase() || event.keyCode;

  if (allowedCharacters.includes(key)) {
    checkInputAgainstWord(word, key);
  }
}

function restartGame() {
  word = "";
  location.reload();
}

async function lookUpWordInDictionary(word) {
  const res = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
  );
  const data = await res.json();

  let displayedword = word.charAt(0).toUpperCase() + word.slice(1);

  if (
    data.message ===
    "Sorry pal, we couldn't find definitions for the word you were looking for."
  ) {
    return `I can't find a definition for ${displayedword}.`;
  }
  return `${displayedword}: ${data[0].meanings[0].definitions[0].definition}`;
}

async function createEndGameContent() {
  const defcont = document.createElement("div");
  console.log(word);
  let text;
  if (word === "67"){
    text = "67! 67! 67! 67! 67! 67! 67! 67! 67! "
  }
  else {
    text = await lookUpWordInDictionary(word);
    console.log(text);
  }
  
  defcont.textContent = text;

  const hr = document.createElement("hr");
  const restartBtn = document.createElement("button");
  restartBtn.style.display = "block";
  restartBtn.textContent = "Restart";
  restartBtn.addEventListener("click", restartGame);

  const br = document.createElement("br");

  gallows.before(hr);
  gallows.before(defcont);
  defcont.after(br);
  defcont.append(restartBtn);

  restartBtn.focus()
}
