#!/usr/bin/env node
/**
 * Climbing Routes MCP Server
 *
 * Provides tools for managing climbing routes, difficulty conversion,
 * and route recommendations based on climber level.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
/**
 * Grade conversion table between different systems
 */
const GRADE_CONVERSION = {
    "beginner": {
        "V-Scale": "VB-V1",
        "Font": "4-5",
        "YDS": "5.6-5.8",
        "French-Sport": "4a-5a"
    },
    "intermediate": {
        "V-Scale": "V2-V4",
        "Font": "5+-6b",
        "YDS": "5.9-5.11a",
        "French-Sport": "5b-6b"
    },
    "advanced": {
        "V-Scale": "V5-V7",
        "Font": "6c-7a+",
        "YDS": "5.11b-5.12c",
        "French-Sport": "6c-7b"
    },
    "expert": {
        "V-Scale": "V8-V10",
        "Font": "7b-7c+",
        "YDS": "5.12d-5.13c",
        "French-Sport": "7c-8a"
    },
    "elite": {
        "V-Scale": "V11+",
        "Font": "8a+",
        "YDS": "5.13d+",
        "French-Sport": "8b+"
    }
};
/**
 * V-Scale to numeric mapping for calculations
 */
const V_SCALE_NUMERIC = {
    "VB": 0, "V0": 1, "V1": 2, "V2": 3, "V3": 4, "V4": 5,
    "V5": 6, "V6": 7, "V7": 8, "V8": 9, "V9": 10, "V10": 11,
    "V11": 12, "V12": 13, "V13": 14, "V14": 15, "V15": 16, "V16": 17
};
/**
 * Difficulty level classification
 */
function getDifficultyLevel(vGrade) {
    const numeric = V_SCALE_NUMERIC[vGrade];
    if (numeric === undefined)
        return "unknown";
    if (numeric <= 2)
        return "beginner";
    if (numeric <= 5)
        return "intermediate";
    if (numeric <= 8)
        return "advanced";
    if (numeric <= 11)
        return "expert";
    return "elite";
}
// ============================================================================
// Zod Schemas for Input Validation
// ============================================================================
const ConvertGradeSchema = z.object({
    grade: z.string().describe("The grade to convert (e.g., 'V4', '6b', '5.11a')"),
    from_system: z.enum(["V-Scale", "Font", "YDS", "French-Sport"]).describe("Source grading system"),
    to_system: z.enum(["V-Scale", "Font", "YDS", "French-Sport"]).describe("Target grading system")
});
const RecommendRoutesSchema = z.object({
    current_level: z.string().describe("Current climbing level in V-Scale (e.g., 'V4')"),
    route_type: z.enum(["boulder", "sport", "trad", "top-rope"]).describe("Type of climbing"),
    goal: z.enum(["maintain", "progress", "challenge"]).describe("Training goal")
});
const AnalyzeProgressSchema = z.object({
    completed_grades: z.array(z.string()).describe("List of grades completed (V-Scale, e.g., ['V3', 'V4', 'V4'])"),
    time_period_days: z.number().optional().describe("Time period in days for analysis (default: 30)")
});
const ClassifyRouteSchema = z.object({
    grade: z.string().describe("Route grade in V-Scale (e.g., 'V5')"),
    characteristics: z.object({
        overhang: z.boolean().optional().describe("Is the route overhanging?"),
        crimpy: z.boolean().optional().describe("Does it require crimp holds?"),
        dynamic: z.boolean().optional().describe("Does it require dynamic moves?"),
        technical: z.boolean().optional().describe("Is it technically demanding?"),
        endurance: z.boolean().optional().describe("Does it require endurance?")
    }).optional().describe("Route characteristics")
});
// ============================================================================
// Tool Implementations
// ============================================================================
/**
 * Convert climbing grades between different systems
 */
function convertGrade(params) {
    const { grade, from_system, to_system } = params;
    // Normalize input grade
    const normalizedGrade = grade.trim().toUpperCase();
    // Find the difficulty level from source system
    let difficultyLevel = null;
    for (const [level, systems] of Object.entries(GRADE_CONVERSION)) {
        const sourceRange = systems[from_system];
        if (sourceRange.includes(normalizedGrade) ||
            sourceRange.split('-').some(g => g.trim() === normalizedGrade)) {
            difficultyLevel = level;
            break;
        }
    }
    if (!difficultyLevel) {
        return JSON.stringify({
            error: `Grade '${grade}' not found in ${from_system} system`,
            suggestion: "Please use a standard grade format"
        }, null, 2);
    }
    const convertedGrade = GRADE_CONVERSION[difficultyLevel][to_system];
    return JSON.stringify({
        original_grade: grade,
        from_system,
        to_system,
        converted_grade: convertedGrade,
        difficulty_level: difficultyLevel,
        explanation: `${grade} (${from_system}) is ${difficultyLevel} level, equivalent to ${convertedGrade} in ${to_system}`
    }, null, 2);
}
/**
 * Recommend routes based on current level and goals
 */
function recommendRoutes(params) {
    const { current_level, route_type, goal } = params;
    const currentNumeric = V_SCALE_NUMERIC[current_level.toUpperCase()];
    if (currentNumeric === undefined) {
        return JSON.stringify({
            error: `Invalid V-grade: ${current_level}`,
            valid_grades: Object.keys(V_SCALE_NUMERIC)
        }, null, 2);
    }
    const recommendations = [];
    if (goal === "maintain") {
        // Suggest routes 1-2 grades below current level
        const lower1 = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric - 1);
        const lower2 = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric - 2);
        recommendations.push(`Volume training at ${lower2} and ${lower1}`, `Work on technique and efficiency at ${current_level}`, `Focus on different route styles`);
    }
    else if (goal === "progress") {
        // Suggest current level + projects one grade up
        const next = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric + 1);
        recommendations.push(`Consolidate ${current_level}: aim for 5+ successful sends`, `Start projecting ${next} routes`, `Work on specific weaknesses (finger strength, technique, endurance)`, `Maintain volume at ${Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric - 1)}`);
    }
    else { // challenge
        const next1 = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric + 1);
        const next2 = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric + 2);
        recommendations.push(`Project ${next1} routes - attempt regularly`, `Occasionally try ${next2} for long-term goals`, `Film attempts and analyze beta`, `Focus on targeted training (hangboard, campus board, etc.)`);
    }
    return JSON.stringify({
        current_level,
        route_type,
        goal,
        difficulty_category: getDifficultyLevel(current_level.toUpperCase()),
        recommendations,
        training_tips: [
            `Warm up with ${Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric - 2)} to ${Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === currentNumeric - 1)}`,
            "Rest 3-5 minutes between attempts",
            "Track your sends to monitor progress",
            "Listen to your body and take rest days"
        ]
    }, null, 2);
}
/**
 * Analyze climbing progress based on completed grades
 */
function analyzeProgress(params) {
    const { completed_grades, time_period_days = 30 } = params;
    if (completed_grades.length === 0) {
        return JSON.stringify({
            error: "No completed grades provided",
            suggestion: "Provide an array of completed grades in V-Scale format"
        }, null, 2);
    }
    // Convert to numeric values
    const numericGrades = completed_grades
        .map(g => V_SCALE_NUMERIC[g.toUpperCase()])
        .filter(n => n !== undefined);
    if (numericGrades.length === 0) {
        return JSON.stringify({
            error: "No valid V-grades found",
            provided: completed_grades,
            valid_format: "VB, V0, V1, V2, etc."
        }, null, 2);
    }
    const maxGrade = Math.max(...numericGrades);
    const avgGrade = numericGrades.reduce((a, b) => a + b, 0) / numericGrades.length;
    const minGrade = Math.min(...numericGrades);
    // Find grade strings
    const maxGradeStr = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === maxGrade);
    const avgGradeStr = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === Math.round(avgGrade));
    const minGradeStr = Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === minGrade);
    // Grade distribution
    const distribution = {};
    completed_grades.forEach(g => {
        const normalized = g.toUpperCase();
        distribution[normalized] = (distribution[normalized] || 0) + 1;
    });
    // Progress insights
    const insights = [];
    const gradeRange = maxGrade - minGrade;
    if (gradeRange <= 1) {
        insights.push("You're maintaining a consistent grade level");
    }
    else if (gradeRange >= 3) {
        insights.push("Good variety in route difficulty - excellent for well-rounded development");
    }
    if (avgGrade >= maxGrade - 0.5) {
        insights.push("You're climbing close to your maximum - consider more volume at lower grades");
    }
    else if (avgGrade <= minGrade + 1) {
        insights.push("Most climbs are well below your max - consider pushing harder routes");
    }
    else {
        insights.push("Good balance between volume and challenge");
    }
    return JSON.stringify({
        analysis_period: `${time_period_days} days`,
        total_routes: completed_grades.length,
        statistics: {
            max_grade: maxGradeStr,
            average_grade: avgGradeStr,
            min_grade: minGradeStr,
            difficulty_level: getDifficultyLevel(maxGradeStr || "V0")
        },
        grade_distribution: distribution,
        insights,
        recommendations: [
            `Next target: ${Object.keys(V_SCALE_NUMERIC).find(k => V_SCALE_NUMERIC[k] === maxGrade + 1)}`,
            `Maintain volume at ${avgGradeStr} to ${maxGradeStr}`,
            "Track completion rates to identify patterns"
        ]
    }, null, 2);
}
/**
 * Classify route difficulty and characteristics
 */
function classifyRoute(params) {
    const { grade, characteristics = {} } = params;
    const normalized = grade.toUpperCase();
    const numeric = V_SCALE_NUMERIC[normalized];
    if (numeric === undefined) {
        return JSON.stringify({
            error: `Invalid V-grade: ${grade}`,
            valid_grades: Object.keys(V_SCALE_NUMERIC)
        }, null, 2);
    }
    const level = getDifficultyLevel(normalized);
    // Build style analysis
    const styleAnalysis = [];
    if (characteristics.overhang)
        styleAnalysis.push("Requires strong core and pulling power");
    if (characteristics.crimpy)
        styleAnalysis.push("Demands finger strength and precise footwork");
    if (characteristics.dynamic)
        styleAnalysis.push("Needs explosive power and coordination");
    if (characteristics.technical)
        styleAnalysis.push("Requires problem-solving and technique");
    if (characteristics.endurance)
        styleAnalysis.push("Tests stamina and route reading");
    // Training suggestions based on characteristics
    const trainingSuggestions = [];
    if (characteristics.crimpy)
        trainingSuggestions.push("Hangboard training for finger strength");
    if (characteristics.dynamic)
        trainingSuggestions.push("Campus board for power development");
    if (characteristics.overhang)
        trainingSuggestions.push("Core exercises and pull-up variations");
    if (characteristics.endurance)
        trainingSuggestions.push("4x4s and longer routes for stamina");
    return JSON.stringify({
        grade: normalized,
        numeric_difficulty: numeric,
        difficulty_level: level,
        characteristics_provided: characteristics,
        style_analysis: styleAnalysis.length > 0 ? styleAnalysis : ["No specific characteristics provided"],
        training_focus: trainingSuggestions.length > 0 ? trainingSuggestions : ["General climbing volume and technique work"],
        estimated_attempts_to_send: {
            flash_probability: numeric <= 3 ? "high" : numeric <= 6 ? "medium" : "low",
            typical_sessions: level === "beginner" ? "1-2" : level === "intermediate" ? "2-4" : level === "advanced" ? "4-8" : "8+"
        }
    }, null, 2);
}
// ============================================================================
// MCP Server Setup
// ============================================================================
const server = new Server({
    name: "climbing-routes-server",
    version: "0.1.0",
}, {
    capabilities: {
        tools: {},
    },
});
/**
 * Tool definitions
 */
const TOOLS = [
    {
        name: "convert_climbing_grade",
        description: "Convert climbing grades between different grading systems (V-Scale, Font, YDS, French Sport). Essential for comparing routes across different regions or gyms.",
        inputSchema: {
            type: "object",
            properties: {
                grade: {
                    type: "string",
                    description: "The grade to convert (e.g., 'V4', '6b', '5.11a')"
                },
                from_system: {
                    type: "string",
                    enum: ["V-Scale", "Font", "YDS", "French-Sport"],
                    description: "Source grading system"
                },
                to_system: {
                    type: "string",
                    enum: ["V-Scale", "Font", "YDS", "French-Sport"],
                    description: "Target grading system"
                }
            },
            required: ["grade", "from_system", "to_system"]
        }
    },
    {
        name: "recommend_climbing_routes",
        description: "Get personalized route recommendations based on current climbing level and training goals. Helps structure training sessions for optimal progress.",
        inputSchema: {
            type: "object",
            properties: {
                current_level: {
                    type: "string",
                    description: "Current climbing level in V-Scale (e.g., 'V4')"
                },
                route_type: {
                    type: "string",
                    enum: ["boulder", "sport", "trad", "top-rope"],
                    description: "Type of climbing"
                },
                goal: {
                    type: "string",
                    enum: ["maintain", "progress", "challenge"],
                    description: "Training goal: maintain (technique/volume), progress (steady improvement), or challenge (push limits)"
                }
            },
            required: ["current_level", "route_type", "goal"]
        }
    },
    {
        name: "analyze_climbing_progress",
        description: "Analyze climbing progress based on completed routes. Provides insights into grade distribution, strengths, and areas for improvement.",
        inputSchema: {
            type: "object",
            properties: {
                completed_grades: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of grades completed in V-Scale (e.g., ['V3', 'V4', 'V4', 'V5'])"
                },
                time_period_days: {
                    type: "number",
                    description: "Time period in days for analysis (default: 30)"
                }
            },
            required: ["completed_grades"]
        }
    },
    {
        name: "classify_climbing_route",
        description: "Classify a climbing route by difficulty and characteristics. Provides training suggestions based on route style.",
        inputSchema: {
            type: "object",
            properties: {
                grade: {
                    type: "string",
                    description: "Route grade in V-Scale (e.g., 'V5')"
                },
                characteristics: {
                    type: "object",
                    properties: {
                        overhang: { type: "boolean", description: "Is the route overhanging?" },
                        crimpy: { type: "boolean", description: "Does it require crimp holds?" },
                        dynamic: { type: "boolean", description: "Does it require dynamic moves?" },
                        technical: { type: "boolean", description: "Is it technically demanding?" },
                        endurance: { type: "boolean", description: "Does it require endurance?" }
                    },
                    description: "Route characteristics"
                }
            },
            required: ["grade"]
        }
    }
];
/**
 * Handler for listing available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
});
/**
 * Handler for tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "convert_climbing_grade": {
                const params = ConvertGradeSchema.parse(args);
                const result = convertGrade(params);
                return {
                    content: [{ type: "text", text: result }],
                };
            }
            case "recommend_climbing_routes": {
                const params = RecommendRoutesSchema.parse(args);
                const result = recommendRoutes(params);
                return {
                    content: [{ type: "text", text: result }],
                };
            }
            case "analyze_climbing_progress": {
                const params = AnalyzeProgressSchema.parse(args);
                const result = analyzeProgress(params);
                return {
                    content: [{ type: "text", text: result }],
                };
            }
            case "classify_climbing_route": {
                const params = ClassifyRouteSchema.parse(args);
                const result = classifyRoute(params);
                return {
                    content: [{ type: "text", text: result }],
                };
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            throw new Error(`Invalid arguments: ${error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ")}`);
        }
        throw error;
    }
});
/**
 * Start the server
 */
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Climbing Routes MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
