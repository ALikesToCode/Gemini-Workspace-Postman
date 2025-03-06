/**
 * Script to fetch the latest Gemini API documentation and update local files
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const API_KEY = process.env.GEMINI_API_KEY || 'YOUR_API_KEY';
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DOCS_DIR = path.join(__dirname, '../../docs');

/**
 * Fetch available models from the Gemini API
 */
async function fetchModels() {
  try {
    const response = await axios.get(`${BASE_URL}/models?key=${API_KEY}`);
    return response.data.models || [];
  } catch (error) {
    console.error('Error fetching models:', error.message);
    return [];
  }
}

/**
 * Fetch detailed information about a specific model
 */
async function fetchModelDetails(modelName) {
  try {
    const response = await axios.get(`${BASE_URL}/models/${modelName}?key=${API_KEY}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching details for model ${modelName}:`, error.message);
    return null;
  }
}

/**
 * Update the API documentation markdown file with the latest model information
 */
async function updateApiDocumentation(models) {
  try {
    // Read the existing documentation file
    const docPath = path.join(DOCS_DIR, 'API_DOCUMENTATION.md');
    let docContent = fs.readFileSync(docPath, 'utf8');

    // Update the models section
    let modelsSection = '## Models\n\nGemini offers several models with different capabilities:\n\n';
    modelsSection += '| Model | Description | Capabilities |\n';
    modelsSection += '|-------|-------------|--------------|';

    for (const model of models) {
      const capabilities = model.supportedGenerationMethods.join(', ');
      modelsSection += `\n| \`${model.name.replace('models/', '')}\` | ${model.description} | ${capabilities} |`;
    }

    // Replace the models section in the documentation
    const modelsRegex = /## Models\n\nGemini offers several models with different capabilities:[\s\S]*?(?=\n## )/;
    docContent = docContent.replace(modelsRegex, modelsSection + '\n\n');

    // Write the updated documentation back to the file
    fs.writeFileSync(docPath, docContent);
    console.log('API documentation updated successfully');
  } catch (error) {
    console.error('Error updating API documentation:', error.message);
  }
}

/**
 * Generate a JSON file with model information for use in collections
 */
async function generateModelInfoJson(models) {
  try {
    const modelInfo = {};
    
    for (const model of models) {
      const modelName = model.name.replace('models/', '');
      modelInfo[modelName] = {
        displayName: model.displayName,
        description: model.description,
        inputTokenLimit: model.inputTokenLimit,
        outputTokenLimit: model.outputTokenLimit || null,
        supportedMethods: model.supportedGenerationMethods
      };
    }
    
    const outputPath = path.join(__dirname, '../../collections/model_info.json');
    fs.writeFileSync(outputPath, JSON.stringify(modelInfo, null, 2));
    console.log('Model info JSON generated successfully');
  } catch (error) {
    console.error('Error generating model info JSON:', error.message);
  }
}

/**
 * Main function to orchestrate the update process
 */
async function main() {
  try {
    console.log('Fetching latest Gemini API information...');
    
    // Fetch all available models
    const models = await fetchModels();
    if (models.length === 0) {
      console.error('No models found. Exiting.');
      return;
    }
    
    console.log(`Found ${models.length} models`);
    
    // Fetch detailed information for each model
    const modelDetails = [];
    for (const model of models) {
      const modelName = model.name.replace('models/', '');
      console.log(`Fetching details for ${modelName}...`);
      const details = await fetchModelDetails(modelName);
      if (details) {
        modelDetails.push(details);
      }
    }
    
    // Update documentation and generate JSON
    await updateApiDocumentation(modelDetails);
    await generateModelInfoJson(modelDetails);
    
    console.log('API documentation update completed');
  } catch (error) {
    console.error('Error in main process:', error.message);
    process.exit(1);
  }
}

// Run the main function
main(); 