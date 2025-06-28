// src/api/dotsBoxesApi.js

/**
 * Helper to communicate with the Java CLI backend for the Dots & Boxes game
 * @param {Object} inputData - payload describing the action (move), difficulty, edge, and current state
 * @returns {Promise<Object>} - resolved game state: { horizontalLines: string[], verticalLines: string[], squares: string[], currentPlayer: string, playerPoints: number, computerPoints: number }
 */
export async function runDotsBoxesGame(inputData) {
  //console.log("FUN IS CALLED");
  const response = await fetch("http://localhost:5050/run/dots-boxes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(inputData),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  // Parse the JSON wrapper
  const wrapper = await response.json();
  //console.log("payload from server raw data:", wrapper);

  // The CLI may return the actual game state JSON inside wrapper.output as a string
  let gameState;
  if (wrapper.output && typeof wrapper.output === 'string') {
    // split by lines in case there's a prefix or logging
    const lines = wrapper.output.trim().split("\n");
    // lines.forEach(line => console.log(line));
    const lastLine = lines[lines.length - 1];
    try {
      gameState = JSON.parse(lastLine);
      console.log(gameState);
    } catch (e) {
      console.error("Failed to parse gameState from output:", lastLine, e);
      throw new Error("Invalid JSON in CLI output");
    }
  } else {
    // fallback to wrapper itself if it directly contains the fields
    gameState = wrapper;
  }

  return gameState;
}
