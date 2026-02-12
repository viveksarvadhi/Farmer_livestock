const axios = require('axios');

const getWeather = async (req, res) => {
    try {
        const { location } = req.query; // Expecting 'City' or 'City, State'

        if (!location) {
            return res.status(400).json({ success: false, message: 'Location is required' });
        }

        const apiKey = process.env.WEATHER_API_KEY;
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=${apiKey}`;

        const response = await axios.get(url);
        const data = response.data;

        const temp = data.main.temp;
        const humidity = data.main.humidity;
        const condition = data.weather[0].main;

        // Generate Feed Advice
        let advice = "Maintain regular feeding schedule.";
        let alertLevel = "Normal";

        if (temp >28) {
            advice = "High Heat Alert: Feed during cooler parts of the day (early morning/late evening). Increase water intake.";
            alertLevel = "Warning";
        } else if (temp < 10) {
            advice = "Cold Weather Alert: Increase energy-rich feed (grains/forage) to help maintain body heat.";
            alertLevel = "Warning";
        } else if (humidity > 80) {
            advice = "High Humidity: Ensure dry bedding and good ventilation to prevent flock/herd illness.";
            alertLevel = "Caution";
        }

        res.json({
            success: true,
            weather: {
                temp,
                humidity,
                condition,
                location: data.name,
                advice,
                alertLevel
            }
        });

    } catch (error) {
        if (error.response) {
            const status = error.response.status;
            const message = error.response.data?.message || 'Weather API Error';

            console.error(`Weather API Error (${status}):`, message);

            if (status === 401) {
                return res.status(503).json({ success: false, message: 'Weather service unavailable (Invalid API configuration)' });
            } else if (status === 404) {
                return res.status(404).json({ success: false, message: 'Location not found' });
            }
        }

        console.error('Weather Controller Error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch weather data' });
    }
};

module.exports = { getWeather };
