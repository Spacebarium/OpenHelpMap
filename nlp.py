from google import genai
import json
from dotenv import load_dotenv
import os
from geopy.geocoders import ArcGIS

load_dotenv()
my_api_key = os.getenv("GEMINI_API_KEY")

def extract_donation_info(user_description: str, api_key: str = None) -> dict:
    """
    Extract category, urgency, and location from user description using Gemini.
    """
    if api_key:
        client = genai.Client(api_key=api_key)
    else:
        client = genai.Client()

    prompt = f"""You are a helpful assistant that extracts structured information from aid requests.

Analyze this description and extract the category, urgency, and location:

"{user_description}"

Rules:
1. category: Must be EXACTLY one of ["DRINKING_WATER", "READY_TO_EAT_MEALS", "RICE_AND_NOODLES", "BABY_FORMULA"]
2. urgency: A string describing the urgency level (e.g., "high", "medium", "low")
3. location: A string with the location mentioned (use "Not specified" if no location mentioned)

Return ONLY a valid JSON object with these three fields, no additional text or markdown:
{{"category": "...", "urgency": "...", "location": "..."}}"""

    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents=prompt
    )

    response_text = response.text.strip()

    # Remove potential markdown code blocks
    if response_text.startswith("```json"):
        response_text = response_text.replace("```json", "").replace("```", "").strip()
    elif response_text.startswith("```"):
        response_text = response_text.replace("```", "").strip()

    try:
        result = json.loads(response_text)
        return result
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON: {e}")
        print(f"Raw response: {response_text}")
        raise

def geocode_location(location_text: str):
    """
    Geocode a location string using ArcGIS. Returns (address, latitude, longitude) or None if not found.
    """
    geolocator = ArcGIS()
    try:
        location = geolocator.geocode(location_text)
        if location:
            return location.address, location.latitude, location.longitude
        else:
            return None
    except Exception as e:
        print(f"Geocoding error: {e}")
        return None

def main():
    api_key = my_api_key
    description = input("Enter donation description: ")
    result = extract_donation_info(description, api_key)

    location_text = result.get("location", "Not specified")
    coordinates = None
    if location_text and location_text != "Not specified":
        geo_result = geocode_location(location_text)
        if geo_result:
            address, lat, lon = geo_result
            coordinates = [lat, lon]
        else:
            coordinates = None
    else:
        coordinates = None

    # Build final JSON output
    output = {
        "category": result.get("category"),
        "urgency": result.get("urgency"),
        "location": coordinates if coordinates else None
    }
    print("\nFinal structured output:")
    print(json.dumps(output, indent=2))

if __name__ == "__main__":
    main()