import { useState, type SetStateAction } from 'react'
import { rot13rot5Encode } from "./rot13"

import './App.css'

const topics = [
  "FVPHERMMN R FNYHGR QRV YNIBENGBEV ARV YHBTUV QV YNIBEB R ABEZNGVIN NAGVAPRAQVB",
  "ONAPUR R SVANAMVNZRAGV",
  "OHQTRG R ERQQVGVIVGN'",
  "PRAAV FHYYR CBYVGVPUR PBZZREPVNYV",
  "PBFGVGHMVBAR VZCERFN PBZZREPVNYR",
  "YRTVFYNMVBAR QRY YNIBEB",
  "ABEZR VTVRAVPUR R FNAVGNEVR",
  "FREIVMVB",
  "FVFGRZN SVFPNYR VGNYVNAB",
  "ZREPRBYBTVN",
  "TRFGVBAR QRYY'VZCERFN PBZZREPVNYR",
  "YN FBPVRGN' R Y'VZCERFN SNZVYVNER",
  "ZNEXRGVAT",
];

import data from './assets/quiz.json' with { type: 'json' };

const getRandomElements = (count: number) => {
  // Scrambling the array
  const scrambled = data.sort(() => Math.random() - 0.5);

  /* Returns a portion of the array starting from index 0 (included)
  and ending at index "count" (excluded). */
  return scrambled.slice(0, count);
}

function App() {

  const [questions, setQuestions] = useState<any[] | null>(null)

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [stats, setStats] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const handleAnswer = (answer: SetStateAction<null>) => {
    if (isLocked || !questions) return;
    setIsLocked(true);

    setSelectedAnswer(answer);
    setShowFeedback(true);
    // @ts-ignore
    setAnswers((prev) => [...prev, answer]);
    // @ts-ignore
    setStats((prev) => [...prev, { q: questions[currentQuestion].number, a: answer.correct }])

    setTimeout(() => {
      setShowFeedback(false);
      setSelectedAnswer(null);
      setIsLocked(false);

      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(currentQuestion + 1);
        //console.log(stats)
      } else {
        const result = answers.filter(
          // @ts-ignore
          (ans, i) => ans.correct //=== questions[i].correctAnswer
        ).length;
        setScore(result);
        setShowResults(true);
        //console.log(stats)
        try {
          let sessions = JSON.parse(localStorage.getItem("testSABstats") || "[]");
          sessions.push({ ts: Date.now(), answers: stats })
          //console.log(sessions)
          localStorage.setItem("testSABstats", JSON.stringify(sessions))
        } catch (e) {
          console.error(e)
        }

      }
    }, 1500); // 1.5 secondi di pausa per mostrare il feedback
  };



  const restartQuiz = () => {
    setQuestions(getRandomElements(40))
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setStats([]);
    setShowResults(false);
    setSelectedAnswer(null);
    setShowFeedback(false);
    // reset timer
  };

  return questions ? (
    <div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {!showResults ? (
          <>
            <h2>
              Domanda {currentQuestion + 1} di {questions.length}
            </h2>
            <h3>[{questions[currentQuestion].number}]: {rot13rot5Encode(topics[questions[currentQuestion].topicIndex - 1])}</h3>
            <p className="mb-6">{rot13rot5Encode(questions[currentQuestion].question)}</p>
            <div style={{ display: "flex", flexFlow: "column", width: "100%" }}>

              {// @ts-ignore
                questions[currentQuestion].answers.map((option) => {
                  const isCorrect = option.correct;
                  const isSelected = option === selectedAnswer;
                  let background = null //"#3b82f6"; // blu
                  if (showFeedback) {
                    if (isSelected && isCorrect) background = "#22c55e"; // verde
                    else if (isSelected && !isCorrect) background = "#ef4444"; // rosso
                    else background = "#9ca3af"; // grigio
                  }
                  return (
                    <button
                      style={{ padding: 20, margin: 10, backgroundColor: background ? background : "", cursor: showFeedback ? "default" : "pointer", }}
                      key={option.text}
                      onClick={() => handleAnswer(option)}
                    >
                      {rot13rot5Encode(option.text)}
                    </button>
                  )
                })}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-4">Risultati</h2>
            <p className="text-lg mb-4">
              Hai risposto correttamente a{" "}
              <span className="font-bold">{score}</span> su{" "}
              {questions.length} domande.
            </p>
            <button
              onClick={restartQuiz}
              className="mt-4 bg-green-500 text-white py-2 px-4 rounded-xl hover:bg-green-600 transition"
            >
              Rifai il test
            </button>
          </>
        )}
      </div>
    </div>
  ) : (
    <button
      onClick={restartQuiz}
      className="mt-4 bg-green-500 text-white py-2 px-4 rounded-xl hover:bg-green-600 transition"
    >
      Inizia il test
    </button>
  )
}

export default App;
