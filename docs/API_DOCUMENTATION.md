# Gemini API Documentation

This document provides detailed information about Google's Gemini API endpoints, parameters, and usage examples.

## Table of Contents

- [Authentication](#authentication)
- [Base URLs](#base-urls)
- [Models](#models)
- [Text Generation](#text-generation)
- [Chat](#chat)
- [Multimodal](#multimodal)
- [Embeddings](#embeddings)
- [Rate Limits](#rate-limits)
- [Error Handling](#error-handling)
- [Best Practices](#best-practices)

## Authentication

All requests to the Gemini API require an API key for authentication.

### Obtaining an API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create or select a project
3. Generate an API key
4. Include this key in all API requests using the `key` query parameter

Example:
```
https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_API_KEY
```

## Base URLs

- **Beta API**: `https://generativelanguage.googleapis.com/v1beta`
- **Production API**: `https://generativelanguage.googleapis.com/v1`

## Models

Gemini offers several models with different capabilities:

| Model | Description | Capabilities |
|-------|-------------|--------------|
| `gemini-pro` | Text-only model | Text generation, chat, code generation |
| `gemini-pro-vision` | Multimodal model | Text + image understanding |
| `embedding-001` | Embedding model | Vector representations of text |

### Listing Available Models

**Endpoint**: `GET /models`

**Example Request**:
```http
GET https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY
```

**Example Response**:
```json
{
  "models": [
    {
      "name": "models/gemini-pro",
      "version": "001",
      "displayName": "Gemini Pro",
      "description": "The best model for text-only prompts.",
      "inputTokenLimit": 30720,
      "outputTokenLimit": 2048,
      "supportedGenerationMethods": [
        "generateContent",
        "countTokens"
      ]
    },
    {
      "name": "models/gemini-pro-vision",
      "version": "001",
      "displayName": "Gemini Pro Vision",
      "description": "The best model for image and text prompts.",
      "inputTokenLimit": 12288,
      "outputTokenLimit": 4096,
      "supportedGenerationMethods": [
        "generateContent",
        "countTokens"
      ]
    }
  ]
}
```

## Text Generation

### Generate Content

**Endpoint**: `POST /models/gemini-pro:generateContent`

**Request Body Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `contents` | array | Array of content parts to generate from |
| `generationConfig` | object | Configuration for text generation |
| `safetySettings` | array | Safety settings for content filtering |

**Generation Config Parameters**:

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `temperature` | float | Controls randomness (0.0-1.0) | 0.7 |
| `topK` | integer | Limits vocabulary to top K tokens | 40 |
| `topP` | float | Nucleus sampling parameter (0.0-1.0) | 0.95 |
| `maxOutputTokens` | integer | Maximum tokens to generate | Model-specific |
| `stopSequences` | array | Sequences that stop generation | [] |

**Example Request**:
```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Write a short story about a robot learning to paint."
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.7,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 800,
    "stopSequences": []
  },
  "safetySettings": [
    {
      "category": "HARM_CATEGORY_HARASSMENT",
      "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      "category": "HARM_CATEGORY_HATE_SPEECH",
      "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
      "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
      "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    }
  ]
}
```

**Example Response**:
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "The robot, designated RT-7, was designed for precision manufacturing..."
          }
        ],
        "role": "model"
      },
      "finishReason": "STOP",
      "index": 0,
      "safetyRatings": [
        {
          "category": "HARM_CATEGORY_HARASSMENT",
          "probability": "NEGLIGIBLE"
        },
        {
          "category": "HARM_CATEGORY_HATE_SPEECH",
          "probability": "NEGLIGIBLE"
        },
        {
          "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          "probability": "NEGLIGIBLE"
        },
        {
          "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
          "probability": "NEGLIGIBLE"
        }
      ]
    }
  ],
  "promptFeedback": {
    "safetyRatings": [
      {
        "category": "HARM_CATEGORY_HARASSMENT",
        "probability": "NEGLIGIBLE"
      },
      {
        "category": "HARM_CATEGORY_HATE_SPEECH",
        "probability": "NEGLIGIBLE"
      },
      {
        "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        "probability": "NEGLIGIBLE"
      },
      {
        "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
        "probability": "NEGLIGIBLE"
      }
    ]
  }
}
```

### Count Tokens

**Endpoint**: `POST /models/gemini-pro:countTokens`

**Example Request**:
```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Count the number of tokens in this text."
        }
      ]
    }
  ]
}
```

**Example Response**:
```json
{
  "totalTokens": 9
}
```

## Chat

Chat functionality uses the same `generateContent` endpoint but with a specific structure for the `contents` array.

### Starting a Chat

**Example Request**:
```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "Hello, I'd like to learn about machine learning. Can you help me?"
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.7,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 800
  }
}
```

### Continuing a Chat

To continue a conversation, include the entire chat history in the `contents` array:

**Example Request**:
```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "Hello, I'd like to learn about machine learning. Can you help me?"
        }
      ]
    },
    {
      "role": "model",
      "parts": [
        {
          "text": "I'd be happy to help you learn about machine learning! Machine learning is a branch of artificial intelligence that focuses on building systems that can learn from and make decisions based on data. What specific aspects of machine learning are you interested in learning about?"
        }
      ]
    },
    {
      "role": "user",
      "parts": [
        {
          "text": "I'd like to know about the different types of machine learning algorithms."
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.7,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 800
  }
}
```

## Multimodal

The Gemini Pro Vision model can process both text and images.

### Image Understanding

**Endpoint**: `POST /models/gemini-pro-vision:generateContent`

**Example Request**:
```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Describe this image in detail."
        },
        {
          "inline_data": {
            "mime_type": "image/jpeg",
            "data": "BASE64_ENCODED_IMAGE"
          }
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.4,
    "topK": 32,
    "topP": 1,
    "maxOutputTokens": 800
  }
}
```

### Multiple Images

You can include multiple images in a single request:

**Example Request**:
```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Compare these two images and tell me the differences."
        },
        {
          "inline_data": {
            "mime_type": "image/jpeg",
            "data": "BASE64_ENCODED_IMAGE_1"
          }
        },
        {
          "inline_data": {
            "mime_type": "image/jpeg",
            "data": "BASE64_ENCODED_IMAGE_2"
          }
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.4,
    "topK": 32,
    "topP": 1,
    "maxOutputTokens": 800
  }
}
```

## Embeddings

Embeddings are vector representations of text that capture semantic meaning.

### Generate Embeddings

**Endpoint**: `POST /models/embedding-001:embedContent`

**Example Request**:
```json
{
  "model": "models/embedding-001",
  "content": {
    "parts": [
      {
        "text": "The quick brown fox jumps over the lazy dog."
      }
    ]
  }
}
```

**Example Response**:
```json
{
  "embedding": {
    "values": [0.0023064255, -0.009327292, ...],
    "statistics": {
      "truncated": false,
      "token_count": 10
    }
  }
}
```

### Task-Specific Embeddings

You can specify different task types for optimized embeddings:

| Task Type | Description |
|-----------|-------------|
| `RETRIEVAL_QUERY` | For search queries |
| `RETRIEVAL_DOCUMENT` | For documents to be searched |
| `SEMANTIC_SIMILARITY` | For comparing text similarity |
| `CLASSIFICATION` | For categorizing text |
| `CLUSTERING` | For grouping similar texts |

**Example Request**:
```json
{
  "model": "models/embedding-001",
  "content": {
    "parts": [
      {
        "text": "How do neural networks work?"
      }
    ]
  },
  "taskType": "RETRIEVAL_QUERY"
}
```

## Rate Limits

Rate limits vary based on your API usage tier:

- **Free Tier**: 60 requests per minute
- **Paid Tier**: Varies based on your quota

To avoid rate limit errors:
- Implement exponential backoff for retries
- Monitor your usage
- Consider batching requests where possible

## Error Handling

Common error codes:

| Status Code | Description | Resolution |
|-------------|-------------|------------|
| 400 | Bad Request | Check request format and parameters |
| 401 | Unauthorized | Verify your API key |
| 403 | Forbidden | Check permissions and quotas |
| 404 | Not Found | Verify endpoint URL and model name |
| 429 | Too Many Requests | Implement rate limiting and backoff |
| 500 | Server Error | Retry with exponential backoff |

Example error response:
```json
{
  "error": {
    "code": 400,
    "message": "Invalid value at 'contents[0].parts[0].text' (TYPE_STRING), \"\"",
    "status": "INVALID_ARGUMENT",
    "details": [
      {
        "@type": "type.googleapis.com/google.rpc.BadRequest",
        "fieldViolations": [
          {
            "field": "contents[0].parts[0].text",
            "description": "Invalid value at 'contents[0].parts[0].text' (TYPE_STRING), \"\""
          }
        ]
      }
    ]
  }
}
```

## Best Practices

### Prompt Engineering

- Be specific and clear in your prompts
- Provide examples for complex tasks
- Use system instructions to guide model behavior
- Break complex tasks into smaller steps

### Performance Optimization

- Use appropriate temperature settings:
  - Lower (0.1-0.3) for factual, deterministic responses
  - Higher (0.7-1.0) for creative content
- Set reasonable token limits to control response length
- Use the countTokens endpoint to estimate costs
- Cache responses for identical queries

### Safety Considerations

- Always implement safety settings
- Review and filter model outputs for sensitive applications
- Implement user feedback mechanisms
- Consider human review for critical applications

### Multimodal Best Practices

- Use high-quality images (JPEG or PNG format)
- Keep image file sizes reasonable (under 10MB)
- Provide specific questions about images
- Combine text context with images for better results 