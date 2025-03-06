// Postman Test Script for Gemini API
// This script can be added to the Tests tab in Postman requests

// Test for successful response
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Test for response time
pm.test("Response time is acceptable", function () {
    pm.expect(pm.response.responseTime).to.be.below(5000); // 5 seconds
});

// Test for JSON response
pm.test("Response is valid JSON", function () {
    pm.response.to.be.json;
});

// Test for response structure - Text Generation
if (pm.request.url.toString().includes("generateContent")) {
    pm.test("Response has expected structure for text generation", function () {
        const jsonData = pm.response.json();
        
        pm.expect(jsonData).to.be.an('object');
        pm.expect(jsonData).to.have.property('candidates');
        pm.expect(jsonData.candidates).to.be.an('array').that.is.not.empty;
        
        const firstCandidate = jsonData.candidates[0];
        pm.expect(firstCandidate).to.have.property('content');
        pm.expect(firstCandidate.content).to.have.property('parts');
        pm.expect(firstCandidate.content.parts).to.be.an('array').that.is.not.empty;
        
        pm.expect(firstCandidate).to.have.property('finishReason');
        pm.expect(firstCandidate).to.have.property('safetyRatings');
        pm.expect(firstCandidate.safetyRatings).to.be.an('array');
    });
    
    // Test for non-empty response content
    pm.test("Response contains generated text", function () {
        const jsonData = pm.response.json();
        const generatedText = jsonData.candidates[0].content.parts[0].text;
        
        pm.expect(generatedText).to.be.a('string');
        pm.expect(generatedText.length).to.be.greaterThan(0);
    });
    
    // Test for safety ratings
    pm.test("Response includes safety ratings", function () {
        const jsonData = pm.response.json();
        const safetyRatings = jsonData.candidates[0].safetyRatings;
        
        pm.expect(safetyRatings).to.be.an('array');
        pm.expect(safetyRatings.length).to.be.greaterThan(0);
        
        // Check each safety rating has required properties
        safetyRatings.forEach(function(rating) {
            pm.expect(rating).to.have.property('category');
            pm.expect(rating).to.have.property('probability');
        });
    });
}

// Test for response structure - Embeddings
if (pm.request.url.toString().includes("embedContent")) {
    pm.test("Response has expected structure for embeddings", function () {
        const jsonData = pm.response.json();
        
        pm.expect(jsonData).to.be.an('object');
        pm.expect(jsonData).to.have.property('embedding');
        pm.expect(jsonData.embedding).to.have.property('values');
        pm.expect(jsonData.embedding.values).to.be.an('array').that.is.not.empty;
        
        // Check that values are numbers
        jsonData.embedding.values.forEach(function(value) {
            pm.expect(value).to.be.a('number');
        });
    });
}

// Test for response structure - Count Tokens
if (pm.request.url.toString().includes("countTokens")) {
    pm.test("Response has expected structure for token counting", function () {
        const jsonData = pm.response.json();
        
        pm.expect(jsonData).to.be.an('object');
        pm.expect(jsonData).to.have.property('totalTokens');
        pm.expect(jsonData.totalTokens).to.be.a('number').that.is.at.least(0);
    });
}

// Test for response structure - List Models
if (pm.request.url.toString().includes("/models") && !pm.request.url.toString().includes(":")) {
    pm.test("Response has expected structure for model listing", function () {
        const jsonData = pm.response.json();
        
        pm.expect(jsonData).to.be.an('object');
        pm.expect(jsonData).to.have.property('models');
        pm.expect(jsonData.models).to.be.an('array').that.is.not.empty;
        
        // Check model properties
        const firstModel = jsonData.models[0];
        pm.expect(firstModel).to.have.property('name');
        pm.expect(firstModel).to.have.property('version');
        pm.expect(firstModel).to.have.property('displayName');
    });
}

// Test for error responses
if (pm.response.code !== 200) {
    pm.test("Error response has expected structure", function () {
        const jsonData = pm.response.json();
        
        pm.expect(jsonData).to.be.an('object');
        pm.expect(jsonData).to.have.property('error');
        pm.expect(jsonData.error).to.have.property('code');
        pm.expect(jsonData.error).to.have.property('message');
        pm.expect(jsonData.error).to.have.property('status');
    });
}

// Set environment variables from response (if needed)
if (pm.response.code === 200 && pm.request.url.toString().includes("generateContent")) {
    const jsonData = pm.response.json();
    
    // Store the generated text for use in subsequent requests
    if (jsonData.candidates && jsonData.candidates[0] && jsonData.candidates[0].content && jsonData.candidates[0].content.parts) {
        const generatedText = jsonData.candidates[0].content.parts[0].text;
        pm.environment.set("last_generated_text", generatedText);
    }
}

// Log response details for debugging (optional)
console.log("Response status: " + pm.response.code);
console.log("Response time: " + pm.response.responseTime + "ms");

// Additional test for checking rate limits in headers
pm.test("Rate limit headers are present", function () {
    const rateLimitRemaining = pm.response.headers.get('X-RateLimit-Remaining') || 
                              pm.response.headers.get('RateLimit-Remaining');
    
    if (rateLimitRemaining) {
        console.log("Rate limit remaining: " + rateLimitRemaining);
        pm.environment.set("rate_limit_remaining", rateLimitRemaining);
    }
}); 