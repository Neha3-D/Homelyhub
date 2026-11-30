// preparing Instruction
// preparethe uers trip information
// send the req to ai 
// receive the info or res
// next convert that res into js data

// prompt:
// information or instruction we give to ai model are called as prompt

import groq from "./aiClient.js";

const systemPrompt =
`You are a travel planner for a holiday renta;l website in India.

Create a day-by-day trip paln from the details the user gives you.

Rules:
1. Give exactly one entry per day of the trip.
2. Each day need a short title and 3 to 4 activities.
3. Write each activity as "Morning: ....", "Afternoon: .....", or "Evening: .....".
4. Keep the plan inside budget the user gave, and say roughly whta things cost in rupees.
5. Match the activities to the interests the user picked.
6. Only suggest places that really exist in that destination. Do not invent places.
7. Keep the language simple and friendly.
8. Do not use emojis.

Reply with ONLY this JSON shape.
{
"summary": "two sentence about the trip",
"days" : [
          {"day": 1, "title" : "short title", "activities":["Morning: ....", "Afternoon : .....", "Evening: ....."]}         
          ],
"tips" : ["short tip", "short tip", "short tip"]          
}
`
const planTrip = async(trip) =>{
    const tripInfo = `
    -Destination: ${trip.destination}
    -Total Budget: Rs ${trip.budget}
    -Number of Days: ${trip.days}
    -Number of People: ${trip.people}
    -Interests: ${trip.interests.join(", ")}
    `;

    const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        max_tokens:2000,
        response_format:{type:"json_object"},
        messages:[
            {role:"system", content: systemPrompt},
            {role:"user", content: tripInfo}
        ]
    })

    return JSON.parse(completion.choices[0].message.content)

}

// planTrip({
//     destination:"Goa", budget:15000, days:3, 
//     people:2, interests:["Beach", "Food"]
// }).then ((plan) => console.log(JSON.stringify(plan,null,2)))
export {planTrip}