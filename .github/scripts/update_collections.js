/**
 * Script to update Postman collections with the latest Gemini API changes
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { Collection } = require('postman-collection');

// Configuration
const POSTMAN_API_KEY = process.env.POSTMAN_API_KEY || 'YOUR_POSTMAN_API_KEY';
const WORKSPACE_ID = process.env.WORKSPACE_ID || 'YOUR_WORKSPACE_ID';
const COLLECTIONS_DIR = path.join(__dirname, '../../collections');

/**
 * Load a collection from a JSON file
 */
function loadCollection(filePath) {
  try {
    const collectionJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return new Collection(collectionJson);
  } catch (error) {
    console.error(`Error loading collection from ${filePath}:`, error.message);
    return null;
  }
}

/**
 * Update collection with the latest model information
 */
function updateCollectionWithModelInfo(collection, modelInfo) {
  try {
    // Find and update model information in the collection
    const modelInfoFolder = collection.items.find(item => item.name === 'Model Information');
    
    if (modelInfoFolder && modelInfoFolder.items) {
      // Update the "Get Model Info" request with the latest model details
      const getModelInfoRequest = modelInfoFolder.items.find(item => item.name === 'Get Model Info');
      
      if (getModelInfoRequest && getModelInfoRequest.request) {
        // Update the description with the latest model capabilities
        const modelName = getModelInfoRequest.request.url.path.find(p => p.includes('models/')).replace('models/', '');
        
        if (modelInfo[modelName]) {
          const model = modelInfo[modelName];
          getModelInfoRequest.request.description = 
            `Get detailed information about the ${model.displayName} model. ` +
            `This model has an input token limit of ${model.inputTokenLimit} and ` +
            `supports: ${model.supportedMethods.join(', ')}.`;
        }
      }
    }
    
    return collection;
  } catch (error) {
    console.error('Error updating collection with model info:', error.message);
    return collection;
  }
}

/**
 * Update a collection in the Postman workspace
 */
async function updatePostmanCollection(collection, collectionId) {
  try {
    const response = await axios.put(
      `https://api.getpostman.com/collections/${collectionId}`,
      { collection: collection.toJSON() },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': POSTMAN_API_KEY
        }
      }
    );
    
    console.log(`Collection ${collection.name} updated successfully`);
    return response.data;
  } catch (error) {
    console.error(`Error updating collection ${collection.name}:`, error.message);
    return null;
  }
}

/**
 * Get all collections from the Postman workspace
 */
async function getWorkspaceCollections() {
  try {
    const response = await axios.get(
      `https://api.getpostman.com/workspaces/${WORKSPACE_ID}/collections`,
      {
        headers: {
          'X-Api-Key': POSTMAN_API_KEY
        }
      }
    );
    
    return response.data.collections || [];
  } catch (error) {
    console.error('Error fetching workspace collections:', error.message);
    return [];
  }
}

/**
 * Create a new collection in the Postman workspace
 */
async function createPostmanCollection(collection) {
  try {
    const response = await axios.post(
      'https://api.getpostman.com/collections',
      { collection: collection.toJSON() },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': POSTMAN_API_KEY
        }
      }
    );
    
    console.log(`Collection ${collection.name} created successfully`);
    return response.data;
  } catch (error) {
    console.error(`Error creating collection ${collection.name}:`, error.message);
    return null;
  }
}

/**
 * Main function to orchestrate the update process
 */
async function main() {
  try {
    console.log('Starting Postman collections update...');
    
    // Load model information
    const modelInfoPath = path.join(COLLECTIONS_DIR, 'model_info.json');
    let modelInfo = {};
    
    if (fs.existsSync(modelInfoPath)) {
      modelInfo = JSON.parse(fs.readFileSync(modelInfoPath, 'utf8'));
    } else {
      console.warn('Model info file not found. Proceeding without model updates.');
    }
    
    // Get existing collections from the workspace
    const workspaceCollections = await getWorkspaceCollections();
    const workspaceCollectionMap = {};
    
    workspaceCollections.forEach(collection => {
      workspaceCollectionMap[collection.name] = collection.id;
    });
    
    // Process each collection file
    const collectionFiles = fs.readdirSync(COLLECTIONS_DIR)
      .filter(file => file.endsWith('.postman_collection.json'));
    
    for (const file of collectionFiles) {
      const filePath = path.join(COLLECTIONS_DIR, file);
      const collection = loadCollection(filePath);
      
      if (!collection) continue;
      
      // Update collection with latest model information
      const updatedCollection = updateCollectionWithModelInfo(collection, modelInfo);
      
      // Update or create the collection in Postman
      if (workspaceCollectionMap[collection.name]) {
        await updatePostmanCollection(updatedCollection, workspaceCollectionMap[collection.name]);
      } else {
        await createPostmanCollection(updatedCollection);
      }
    }
    
    console.log('Postman collections update completed');
  } catch (error) {
    console.error('Error in main process:', error.message);
    process.exit(1);
  }
}

// Run the main function
main(); 