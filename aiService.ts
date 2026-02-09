
import { GoogleGenAI, Type } from "@google/genai";
import { User, Project, Department } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class AIService {
  static async recommendDepartment(project: Partial<Project>, departments: Department[]): Promise<string> {
    const prompt = `
      Analyze this project and recommend the best department from the provided list based on domain tags.
      Project Title: ${project.title}
      Project Description: ${project.description}
      Required Skills: ${project.required_skills?.join(", ")}

      Departments:
      ${departments.map(d => `- ID: ${d.id}, Name: ${d.name}, Tags: ${d.domain_tags.join(", ")}`).join("\n")}

      Return ONLY the department ID.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text?.trim() || departments[0].id;
    } catch (error) {
      console.error("AI Dept Recommendation failed", error);
      return departments[0].id;
    }
  }

  static async recommendEmployees(project: Project, employees: User[]): Promise<{userId: string, score: number, reasoning: string}[]> {
    const filteredEmployees = employees.filter(e => e.current_workload < 2);
    
    const prompt = `
      Task: Recommend the top 3 employees for a project based on skill overlap.
      Project: ${project.title}
      Required Skills: ${project.required_skills.join(", ")}

      Candidates:
      ${filteredEmployees.map(e => `- ID: ${e.id}, Name: ${e.name}, Skills: ${e.skills.join(", ")}, Workload: ${e.current_workload}`).join("\n")}

      Return a JSON array of recommendations.
      Format: [{"userId": "id", "score": 0.95, "reasoning": "short explanation"}]
      Sort by score descending.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                userId: { type: Type.STRING },
                score: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              },
              required: ["userId", "score", "reasoning"]
            }
          }
        }
      });
      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("AI Employee Recommendation failed", error);
      return [];
    }
  }
}
