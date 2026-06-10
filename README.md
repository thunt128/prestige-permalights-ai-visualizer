# Prestige PermaLights – AI Visualizer & Quote Generator

An AI-powered permanent lighting visualizer and customer quote system built for a permanent lighting business. Customers enter their address or upload a photo of their home, describe where they want lights, and the tool generates a realistic AI preview of their roofline lighting — then produces a fully branded proposal with pricing and PDF export.

---

## What This Does

This tool solves the #1 problem in the permanent lighting sales process: customers can't visualize what the lights will actually look like on their home before buying. This app fixes that by:

1. Pulling a real photo of the customer's home from Google Street View using their address
2. 2. Letting the customer describe where they want lights (front eaves, gable peaks, garage roofline, etc.)
   3. 3. Sending that photo + description to an AI image-editing model that adds photorealistic lights to the roofline
      4. 4. Rolling that AI-generated "after" image directly into a branded customer proposal with footage-based pricing, discounts, signature capture, and PDF export
        
         5. ---
        
         6. ## Features
        
         7. - Address input that automatically fetches a front-facing house photo via Google Street View Static API
            - - Manual photo upload as a fallback if Street View is unavailable or outdated
              - - Customer describes lighting placement and color preference (warm white, cool white, color-changing RGB)
                - - AI generates a photorealistic nighttime render of the home with permanent lights on the roofline
                  - - Leaflet.js map for tracing the roofline and measuring footage
                    - - Footage-based pricing calculator with promotional discount support
                      - - Branded customer-facing proposal with before + after images
                        - - Signature capture
                          - - Print-ready / PDF export layout
                            - - Netlify serverless functions keep all API keys secure and off the front end
                             
                              - ---

                              ## Tech Stack

                              - HTML, CSS, JavaScript
                              - - Leaflet.js for satellite map and roofline measurement
                                - - Google Street View Static API + Geocoding API for automatic house photo retrieval
                                  - - OpenAI image edit API for AI lighting visualization
                                    - - Netlify for hosting and serverless function deployment
                                     
                                      - ---

                                      ## How It Works (Architecture)

                                      ```
                                      Customer enters address
                                              |
                                              v
                                      Netlify Function: streetview.js
                                        - Geocoding API converts address to coordinates
                                        - Street View Static API returns house photo
                                              |
                                              v
                                      Customer describes lighting placement + selects color
                                              |
                                              v
                                      Netlify Function: generate.js
                                        - Sends house photo + lighting prompt to OpenAI image edit API
                                        - Returns AI-generated roofline lighting preview
                                              |
                                              v
                                      Leaflet map roofline tracing -> footage calculation -> price
                                              |
                                              v
                                      Branded proposal with before/after images, pricing, signature, PDF export
                                      ```

                                      ---

                                      ## Environment Variables

                                      All API keys are stored as Netlify environment variables — never in the front-end code.

                                      | Variable | What It's For |
                                      |---|---|
                                      | `GOOGLE_API_KEY` | Google Geocoding API + Street View Static API |
                                      | `OPENAI_API_KEY` | OpenAI image edit API for AI lighting generation |

                                      ---

                                      ## Project Structure

                                      ```
                                      /
                                      ├── index.html               # Main app — quote form, map, proposal
                                      ├── netlify.toml             # Tells Netlify where functions live
                                      ├── netlify/
                                      │   └── functions/
                                      │       ├── streetview.js    # Fetches house photo from address
                                      │       └── generate.js      # Sends photo + prompt to AI, returns render
                                      ├── assets/                  # Logo, brand images
                                      └── README.md
                                      ```

                                      ---

                                      ## Setup & Local Development

                                      1. Clone this repo
                                      2. 2. Install Netlify CLI: `npm install -g netlify-cli`
                                         3. 3. Create a `.env` file in the project root (this file is gitignored):
                                            4. ```
                                               GOOGLE_API_KEY=your_google_key_here
                                               OPENAI_API_KEY=your_openai_key_here
                                               ```
                                               4. Run locally: `netlify dev`
                                               5. 5. Open `http://localhost:8888`
                                                 
                                                  6. For the live site, add both keys as Environment Variables in your Netlify dashboard under Site settings → Environment variables.
                                                 
                                                  7. ---
                                                 
                                                  8. ## AI Lighting Prompt
                                                 
                                                  9. The prompt sent to the image-edit API is dynamically built from the customer's inputs:
                                                 
                                                  10. ```
                                                      Using the provided photo of this house as the exact base image, add permanent
                                                      exterior LED accent lights along the roofline. Keep the house, landscaping,
                                                      and all other details exactly the same — only add the lights.
                                                      Placement: [customer description]
                                                      Color: [customer selection]
                                                      Style: small evenly-spaced point lights mounted under the roof edge, facing
                                                      downward/outward. Nighttime scene, photorealistic, lights glowing softly.
                                                      Do not change roof shape, windows, siding, or structure.
                                                      ```

                                                      ---

                                                      ## Important Notes

                                                      - All AI-generated images are labeled "AI visualization for illustration purposes only — not an exact representation of final product"
                                                      - - House photos are sourced from Google Street View or customer upload — Zillow/Realtor scraping is intentionally avoided due to their terms of service
                                                        - - API keys are never exposed in front-end JavaScript — all key usage happens inside Netlify serverless functions
                                                         
                                                          - ---

                                                          ## Author

                                                          Built by thunt128
                                                          Permanent lighting business tool — built to close more jobs faster with a better customer experience.
