// Example cards for demos. Used by seed.ts, never by the app itself.
export const sampleCards = [
  // JavaScript
  {
    question: "What does === check that == does not?",
    answer:
      "Both value and type. == converts the types first, so 0 == \"0\" is true, but 0 === \"0\" is false.",
    topic: "JavaScript",
    known: true,
  },
  {
    question: "What is a closure?",
    answer:
      "A function that remembers the variables of the scope where it was created, even after that scope has finished.",
    topic: "JavaScript",
    known: false,
  },
  {
    question: "What is the difference between var, let and const?",
    answer:
      "var is function-scoped and hoisted. let and const are block-scoped. const cannot be reassigned.",
    topic: "JavaScript",
    known: false,
  },
  {
    question: "What does Promise.all do?",
    answer:
      "It waits until all promises are resolved and returns an array of the results. It rejects as soon as one promise rejects.",
    topic: "JavaScript",
    known: false,
  },

  // React
  {
    question: "Why does React need the key prop in a list?",
    answer:
      "It helps React to recognize which items were added, changed or removed, so it can update the list correctly and efficiently.",
    topic: "React",
    known: true,
  },
  {
    question: "What does useState return?",
    answer:
      "An array with two items: the current value and a function to change it.",
    topic: "React",
    known: false,
  },
  {
    question: "When does useEffect with an empty dependency array run?",
    answer:
      "Once, after the first render. Its cleanup function runs when the component is removed.",
    topic: "React",
    known: false,
  },
  {
    question: "What are props?",
    answer:
      "Inputs that a parent component passes to a child component. A child must not change them.",
    topic: "React",
    known: false,
  },

  // Web basics
  {
    question: "What does CORS stand for?",
    answer:
      "Cross-Origin Resource Sharing: a browser mechanism that lets a server say which other origins may read its responses.",
    topic: "Web basics",
    known: false,
  },
  {
    question: "What is the difference between the status codes 401 and 403?",
    answer:
      "401: you are not authenticated (not logged in). 403: you are logged in, but not allowed to do this.",
    topic: "Web basics",
    known: false,
  },
  {
    question: "What does an HTTP PUT request do in a REST API?",
    answer: "It replaces an existing resource with the data sent in the request.",
    topic: "Web basics",
    known: false,
  },
  {
    question: "What does the status code 404 mean?",
    answer: "Not found: the server cannot find the requested resource.",
    topic: "Web basics",
    known: true,
  },

  // CSS
  {
    question: "What does box-sizing: border-box change?",
    answer:
      "Width and height then include padding and border, instead of adding them on top of the content size.",
    topic: "CSS",
    known: false,
  },
  {
    question: "What is the difference between Flexbox and Grid?",
    answer:
      "Flexbox lays out items in one dimension (a row or a column). Grid lays them out in two dimensions (rows and columns).",
    topic: "CSS",
    known: false,
  },

  // Git
  {
    question: "What is the difference between git fetch and git pull?",
    answer:
      "fetch downloads new commits but does not change your files. pull is fetch plus a merge into your current branch.",
    topic: "Git",
    known: false,
  },
  {
    question: "What does git stash do?",
    answer:
      "It saves your uncommitted changes aside and gives you a clean working tree. git stash pop brings them back.",
    topic: "Git",
    known: false,
  },

  // This project
  {
    question: "Why does the backend never take the card owner from the request body?",
    answer:
      "Because a client could send any value. The owner comes from the session, which the server checks itself.",
    topic: "This project",
    known: false,
  },
  {
    question:
      "Why does the API answer 404, not 403, for the card of another user?",
    answer:
      "So that ids of other users do not leak: from the outside, a foreign card looks exactly like a card that does not exist.",
    topic: "This project",
    known: false,
  },
];
