// content.js - Runs inside the StackOverflow page
(function () {
  // Check if we are on a question page
  if (window.location.href.includes("stackoverflow.com/questions")) {
    // --- 1. Basic Data Capture ---
    const url = window.location.href;
    const titleElement = document.getElementById("question-header");
    const title = titleElement
      ? titleElement.innerText.trim()
      : "No Title Found";

    // --- 2. Advanced Snippet Scraping Logic ---
    let bestSnippet = "No code snippet found for injection.";

    // Try to find the ACCEPTED ANSWER first (most reliable source)
    const acceptedAnswer = document.querySelector(".accepted-answer pre code");

    if (acceptedAnswer) {
      // Found an accepted answer with a code block
      bestSnippet = acceptedAnswer.innerText.trim();
    } else {
      // If no accepted answer, try to find the highest-voted answer's code block
      // Find all answers
      const answers = document.querySelectorAll(".answer");

      let topVotedAnswer = null;
      let maxVotes = -Infinity;

      // Iterate over answers to find the one with the highest score
      answers.forEach((answer) => {
        const voteElement = answer.querySelector(".js-vote-count");
        const votes = voteElement ? parseInt(voteElement.innerText, 10) : 0;

        if (votes > maxVotes) {
          maxVotes = votes;
          topVotedAnswer = answer;
        }
      });

      // If we found a top-voted answer, try to extract the first code block from it
      if (topVotedAnswer) {
        const codeBlock = topVotedAnswer.querySelector("pre code");
        if (codeBlock) {
          bestSnippet = codeBlock.innerText.trim();
        }
      }
    }
    // ---------------------------------------------------

    // Data to be sent to the Express backend
    const queryData = {
      url: url,
      title: title,
      snippet: bestSnippet, // Now contains the scraped code
    };

    // POST the data to your Express backend
    fetch("http://localhost:3000/api/queries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(queryData),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("StackMind: Successfully saved query and snippet:", data);
      })
      .catch((error) => {
        console.error("StackMind Error: Could not save query.", error);
      });
  }
})();
