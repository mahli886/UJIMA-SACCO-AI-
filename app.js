document.getElementById("loanForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const resultDiv = document.getElementById("result");

    const data = {
        name: document.getElementById("name").value.trim(),
        occupation: document.getElementById("occupation").value,
        amount: Number(document.getElementById("amount").value),
        children: Number(document.getElementById("children").value),
        childrenUnder5: Number(document.getElementById("childrenUnder5").value),
        message: "Loan request"
    };

    console.log("SENDING DATA:", data);

    try {
        resultDiv.innerHTML = "<p>⏳ Processing application...</p>";

        const response = await fetch(
            "https://mahlu.app.n8n.cloud/webhook/loan",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const text = await response.text();

        console.log("RAW RESPONSE:", text);

        const result = text
            ? JSON.parse(text)
            : {
                  riskScore: 0,
                  decision: "No response received"
              };

        console.log("PARSED RESULT:", result);

        resultDiv.innerHTML = `
            <div class="result-card">

                <h2>📋 Application Result</h2>

                <div class="result-item">
                    <strong>👤 Name</strong>
                    <span>${data.name}</span>
                </div>

                <div class="result-item">
                    <strong>💼 Occupation</strong>
                    <span>${data.occupation}</span>
                </div>

                <div class="result-item">
                    <strong>💰 Loan Amount</strong>
                    <span>KES ${data.amount.toLocaleString()}</span>
                </div>

                <div class="result-item">
                    <strong>📊 Risk Score</strong>
                    <span>${result.riskScore ?? "N/A"}</span>
                </div>

                <div class="result-item decision">
                    <strong>✅ Decision</strong>
                    <span>${result.decision ?? "Pending"}</span>
                </div>

                ${
                    result.hunterSummary
                        ? `
                    <div class="hunter-section">
                        <h3>🎯 Hunter Review Brief</h3>
                        <p style="white-space: pre-line;">
${result.hunterSummary}
                        </p>
                    </div>
                `
                        : ""
                }

            </div>
        `;
    } catch (error) {
        console.error("Submission Error:", error);

        resultDiv.innerHTML = `
            <div class="result-card error">
                <h2>❌ Error</h2>
                <p>
                    Error submitting application.
                    Please check your n8n workflow and webhook configuration.
                </p>
            </div>
        `;
    }
});