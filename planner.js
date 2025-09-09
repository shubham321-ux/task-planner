#!/usr/bin/env node

const readline = require("readline");

//  Your API Key and URL
const GEMINI_API_KEY = "AIzaSyBLsTcH2TMKYSPxwNU1pMpb6TaotyEChYY";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const tasks = [];
let questionPrompt = "";
let isQuestionMode = false;

const askInitialChoice = () => {
  rl.question(
    'What do you want to do? Type "question" or "task-steps": ',
    async (choice) => {
      choice = choice.trim().toLowerCase();

      if (choice === "question") {
        isQuestionMode = true;
        rl.question("Enter your question:\n", async (input) => {
          questionPrompt = `I want to ask a question. Please give a simple and crystal clear answer with helpful suggestions after deep analysis. My question is: ${input}`;
          rl.close();
          await sendToGemini();
        });
      } else if (choice === "task-steps") {
        isQuestionMode = false;
        askTask();
      } else {
        console.log(
          '\n❌ Invalid choice. Please type "question" or "task-steps".\n'
        );
        askInitialChoice(); // ask again
      }
    }
  );
};

const askTask = () => {
  rl.question('Enter a task (or type "done" to finish): ', async (input) => {
    const task = input.trim();
    if (task.toLowerCase() === "done") {
      rl.close();
      await sendToGemini();
    } else {
      tasks.push(task);
      askTask();
    }
  });
};

const sendToGemini = async () => {
  const prompt = isQuestionMode
    ? questionPrompt
    : `
You are a coding assistant.
The user provided these development tasks:

${tasks.map((t, i) => `${i + 1}. ${t}`).join("\n")}

Please return a clear, easy-to-follow plan for each task — breaking them into small steps.
`;

  console.log("\n⏳ Plwase Wait...\n");

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log(prompt);
    if (content) {
      console.log("✅ please wait for  Best  Response:\n");
      console.log(content);
    } else {
      console.error("❌ AI did not return a valid response.");
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("🚨 Error:", err.message);
  }
};

// Start the CLI
console.log("📝 Welcome to Auto Planner CLI");
askInitialChoice();
