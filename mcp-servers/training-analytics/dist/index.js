#!/usr/bin/env node
/**
 * Training Analytics MCP Server
 *
 * Provides tools for analyzing climbing training data, calculating progress curves,
 * assessing training load, and providing injury prevention warnings.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
const V_SCALE_NUMERIC = {
    "VB": 0, "V0": 1, "V1": 2, "V2": 3, "V3": 4, "V4": 5,
    "V5": 6, "V6": 7, "V7": 8, "V8": 9, "V9": 10, "V10": 11,
    "V11": 12, "V12": 13, "V13": 14, "V14": 15, "V15": 16, "V16": 17
};
// ============================================================================
// Zod Schemas for Input Validation
// ============================================================================
const TrainingSessionSchema = z.object({
    date: z.string().describe("Session date in ISO format (YYYY-MM-DD)"),
    duration_minutes: z.number().min(0).describe("Session duration in minutes"),
    routes_completed: z.number().min(0).describe("Number of routes completed"),
    max_grade: z.string().describe("Maximum grade attempted (V-Scale)"),
    average_grade: z.string().describe("Average grade of session (V-Scale)"),
    rest_quality: z.number().min(1).max(5).describe("Rest quality before session (1-5)"),
    perceived_exertion: z.number().min(1).max(10).describe("RPE after session (1-10)"),
    injuries_reported: z.array(z.string()).optional().describe("Any injuries or pain reported")
});
const CalculateProgressSchema = z.object({
    sessions: z.array(TrainingSessionSchema).describe("Array of training sessions to analyze"),
    analysis_window_days: z.number().optional().describe("Days to analyze (default: 90)")
});
const AssessTrainingLoadSchema = z.object({
    sessions: z.array(TrainingSessionSchema).describe("Array of recent training sessions"),
    athlete_experience: z.enum(["beginner", "intermediate", "advanced", "elite"]).describe("Climber experience level")
});
const PredictInjuryRiskSchema = z.object({
    sessions: z.array(TrainingSessionSchema).describe("Recent training sessions"),
    age: z.number().optional().describe("Climber age"),
    injury_history: z.array(z.string()).optional().describe("Past injuries")
});
const GenerateTrainingPlanSchema = z.object({
    current_max_grade: z.string().describe("Current maximum grade (V-Scale)"),
    goal_grade: z.string().describe("Target grade (V-Scale)"),
    weeks_available: z.number().min(4).max(52).describe("Training period in weeks"),
    sessions_per_week: z.number().min(2).max(6).describe("Training sessions per week"),
    weaknesses: z.array(z.string()).optional().describe("Specific areas to improve")
});
// ============================================================================
// Utility Functions
// ============================================================================
function parseDate(dateStr) {
    return new Date(dateStr);
}
function calculateDaysBetween(date1, date2) {
    const d1 = parseDate(date1);
    const d2 = parseDate(date2);
    return Math.abs(Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
}
function gradeToNumeric(grade) {
    return V_SCALE_NUMERIC[grade.toUpperCase()] ?? null;
}
function numericToGrade(numeric) {
    const entry = Object.entries(V_SCALE_NUMERIC).find(([, v]) => v === Math.round(numeric));
    return entry ? entry[0] : "Unknown";
}
// ============================================================================
// Tool Implementations
// ============================================================================
/**
 * Calculate progress curve from training sessions
 */
function calculateProgress(params) {
    const { sessions, analysis_window_days = 90 } = params;
    if (sessions.length === 0) {
        return JSON.stringify({
            error: "No training sessions provided",
            suggestion: "Provide at least one training session"
        }, null, 2);
    }
    // Sort sessions by date
    const sortedSessions = [...sessions].sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime());
    const latestDate = sortedSessions[sortedSessions.length - 1].date;
    const earliestAllowed = new Date(parseDate(latestDate).getTime() - analysis_window_days * 24 * 60 * 60 * 1000);
    const relevantSessions = sortedSessions.filter(s => parseDate(s.date) >= earliestAllowed);
    // Calculate progress points
    const progressPoints = relevantSessions.map((session, idx) => {
        const maxNumeric = gradeToNumeric(session.max_grade) ?? 0;
        const volume = session.routes_completed * session.duration_minutes;
        // Determine trend by comparing to previous sessions
        let trend = "plateauing";
        if (idx >= 2) {
            const prevMax = gradeToNumeric(relevantSessions[idx - 1].max_grade) ?? 0;
            const prev2Max = gradeToNumeric(relevantSessions[idx - 2].max_grade) ?? 0;
            if (maxNumeric > prevMax && maxNumeric >= prev2Max) {
                trend = "improving";
            }
            else if (maxNumeric < prevMax && maxNumeric <= prev2Max) {
                trend = "declining";
            }
        }
        return {
            date: session.date,
            max_grade_numeric: maxNumeric,
            volume,
            trend
        };
    });
    // Calculate statistics
    const maxGrades = progressPoints.map(p => p.max_grade_numeric);
    const overallMax = Math.max(...maxGrades);
    const overallMin = Math.min(...maxGrades);
    const avgGrade = maxGrades.reduce((a, b) => a + b, 0) / maxGrades.length;
    const totalVolume = progressPoints.reduce((sum, p) => sum + p.volume, 0);
    const avgVolume = totalVolume / progressPoints.length;
    // Detect plateau or progress
    const recentPoints = progressPoints.slice(-5);
    const recentGrades = recentPoints.map(p => p.max_grade_numeric);
    const recentVariance = Math.max(...recentGrades) - Math.min(...recentGrades);
    const status = recentVariance <= 1 ? "plateau_detected" : "progressing";
    return JSON.stringify({
        analysis_period: `${analysis_window_days} days`,
        sessions_analyzed: relevantSessions.length,
        progress_curve: {
            max_grade_achieved: numericToGrade(overallMax),
            starting_grade: numericToGrade(progressPoints[0].max_grade_numeric),
            current_grade: numericToGrade(progressPoints[progressPoints.length - 1].max_grade_numeric),
            average_grade: numericToGrade(Math.round(avgGrade)),
            grade_improvement: overallMax - progressPoints[0].max_grade_numeric
        },
        volume_stats: {
            total_routes: relevantSessions.reduce((sum, s) => sum + s.routes_completed, 0),
            total_minutes: relevantSessions.reduce((sum, s) => sum + s.duration_minutes, 0),
            average_session_duration: Math.round(relevantSessions.reduce((sum, s) => sum + s.duration_minutes, 0) / relevantSessions.length),
            average_routes_per_session: Math.round(relevantSessions.reduce((sum, s) => sum + s.routes_completed, 0) / relevantSessions.length)
        },
        trend_analysis: {
            status,
            recent_trend: recentPoints[recentPoints.length - 1]?.trend || "unknown",
            recommendation: status === "plateau_detected"
                ? "Consider changing training approach: vary route styles, increase intensity, or add periodization"
                : "Keep up the good work! Maintain current training approach"
        },
        progress_points: progressPoints.map(p => ({
            date: p.date,
            grade: numericToGrade(p.max_grade_numeric),
            trend: p.trend
        }))
    }, null, 2);
}
/**
 * Assess training load and recovery
 */
function assessTrainingLoad(params) {
    const { sessions, athlete_experience } = params;
    if (sessions.length === 0) {
        return JSON.stringify({
            error: "No sessions provided"
        }, null, 2);
    }
    // Calculate acute and chronic load (last 7 days vs last 28 days)
    const sortedSessions = [...sessions].sort((a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime());
    const now = new Date();
    const last7Days = sortedSessions.filter(s => calculateDaysBetween(s.date, now.toISOString().split('T')[0]) <= 7);
    const last28Days = sortedSessions.filter(s => calculateDaysBetween(s.date, now.toISOString().split('T')[0]) <= 28);
    // Acute load (7 days)
    const acuteLoad = last7Days.reduce((sum, s) => {
        const loadScore = s.duration_minutes * s.perceived_exertion * s.routes_completed / 100;
        return sum + loadScore;
    }, 0);
    // Chronic load (28 days average)
    const chronicLoad = last28Days.reduce((sum, s) => {
        const loadScore = s.duration_minutes * s.perceived_exertion * s.routes_completed / 100;
        return sum + loadScore;
    }, 0) / 4; // Average per week
    // Acute:Chronic Ratio (ACR)
    const acr = chronicLoad > 0 ? acuteLoad / chronicLoad : 0;
    // Recommended ACR ranges by experience
    const acrRanges = {
        beginner: { min: 0.8, max: 1.2, optimal: 1.0 },
        intermediate: { min: 0.85, max: 1.3, optimal: 1.1 },
        advanced: { min: 0.9, max: 1.4, optimal: 1.2 },
        elite: { min: 0.95, max: 1.5, optimal: 1.3 }
    };
    const targetRange = acrRanges[athlete_experience];
    let loadStatus;
    let recommendation;
    if (acr < targetRange.min) {
        loadStatus = "undertraining";
        recommendation = "Training load is low. Consider increasing volume or intensity gradually.";
    }
    else if (acr >= targetRange.min && acr <= targetRange.max) {
        loadStatus = "optimal";
        recommendation = "Training load is well-balanced. Maintain current approach.";
    }
    else if (acr > targetRange.max && acr <= 1.5) {
        loadStatus = "overreaching";
        recommendation = "Training load is high. Ensure adequate recovery and monitor for fatigue.";
    }
    else {
        loadStatus = "overtraining";
        recommendation = "⚠️ Training load is very high! Take a recovery week and reduce intensity.";
    }
    // Rest quality analysis
    const avgRestQuality = sessions.reduce((sum, s) => sum + s.rest_quality, 0) / sessions.length;
    const restWarning = avgRestQuality < 3
        ? "⚠️ Rest quality is below optimal. Prioritize sleep and recovery."
        : "Rest quality is good.";
    return JSON.stringify({
        athlete_experience,
        training_load_analysis: {
            acute_load_7days: Math.round(acuteLoad),
            chronic_load_28days_avg: Math.round(chronicLoad),
            acute_chronic_ratio: Number(acr.toFixed(2)),
            load_status: loadStatus,
            target_acr_range: `${targetRange.min} - ${targetRange.max}`,
            optimal_acr: targetRange.optimal
        },
        recommendations: [
            recommendation,
            restWarning
        ],
        recovery_metrics: {
            average_rest_quality: Number(avgRestQuality.toFixed(1)),
            average_perceived_exertion: Number((sessions.reduce((sum, s) => sum + s.perceived_exertion, 0) / sessions.length).toFixed(1)),
            sessions_last_7days: last7Days.length,
            sessions_last_28days: last28Days.length
        },
        next_steps: loadStatus === "optimal"
            ? ["Continue current training", "Monitor recovery", "Track progress weekly"]
            : loadStatus === "overtraining"
                ? ["Take 3-7 days off", "Focus on mobility work", "Reassess after rest week"]
                : ["Gradually increase volume by 10-15%", "Add one extra session per week", "Monitor RPE carefully"]
    }, null, 2);
}
/**
 * Predict injury risk based on training patterns
 */
function predictInjuryRisk(params) {
    const { sessions, age = 30, injury_history = [] } = params;
    if (sessions.length < 3) {
        return JSON.stringify({
            error: "Need at least 3 sessions for injury risk assessment"
        }, null, 2);
    }
    const sortedSessions = [...sessions].sort((a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime());
    let riskScore = 0;
    const riskFactors = [];
    // Factor 1: Rapid load increase
    if (sortedSessions.length >= 2) {
        const recentLoad = sortedSessions[0].duration_minutes * sortedSessions[0].perceived_exertion;
        const previousLoad = sortedSessions[1].duration_minutes * sortedSessions[1].perceived_exertion;
        const loadIncrease = (recentLoad - previousLoad) / previousLoad;
        if (loadIncrease > 0.3) {
            riskScore += 25;
            riskFactors.push(`Rapid load increase: ${Math.round(loadIncrease * 100)}% (threshold: 30%)`);
        }
    }
    // Factor 2: Insufficient rest
    const avgRestQuality = sortedSessions.slice(0, 5).reduce((sum, s) => sum + s.rest_quality, 0) / Math.min(5, sortedSessions.length);
    if (avgRestQuality < 2.5) {
        riskScore += 20;
        riskFactors.push(`Poor rest quality: ${avgRestQuality.toFixed(1)}/5`);
    }
    // Factor 3: High perceived exertion consistently
    const avgRPE = sortedSessions.slice(0, 5).reduce((sum, s) => sum + s.perceived_exertion, 0) / Math.min(5, sortedSessions.length);
    if (avgRPE > 8) {
        riskScore += 20;
        riskFactors.push(`Sustained high RPE: ${avgRPE.toFixed(1)}/10`);
    }
    // Factor 4: Age-related risk
    if (age > 40) {
        riskScore += 10;
        riskFactors.push(`Age factor: ${age} years (recovery takes longer)`);
    }
    // Factor 5: Injury history
    if (injury_history.length > 0) {
        riskScore += 15;
        riskFactors.push(`Previous injuries: ${injury_history.join(", ")}`);
    }
    // Factor 6: Recent injuries reported
    const recentInjuries = sortedSessions.slice(0, 3).flatMap(s => s.injuries_reported || []);
    if (recentInjuries.length > 0) {
        riskScore += 30;
        riskFactors.push(`Recent pain/injuries: ${recentInjuries.join(", ")}`);
    }
    // Determine risk level
    let riskLevel;
    let action;
    if (riskScore < 20) {
        riskLevel = "low";
        action = "Continue training with normal precautions";
    }
    else if (riskScore < 40) {
        riskLevel = "moderate";
        action = "Monitor symptoms closely, consider adding extra rest day";
    }
    else if (riskScore < 60) {
        riskLevel = "high";
        action = "⚠️ Take preventive measures: reduce intensity, add mobility work, consult physio if pain persists";
    }
    else {
        riskLevel = "very_high";
        action = "🚨 STOP training if experiencing pain. Consult a healthcare professional.";
    }
    return JSON.stringify({
        injury_risk_assessment: {
            risk_score: riskScore,
            risk_level: riskLevel,
            confidence: sortedSessions.length >= 10 ? "high" : "moderate"
        },
        risk_factors: riskFactors.length > 0 ? riskFactors : ["No significant risk factors detected"],
        recommendations: {
            immediate_action: action,
            preventive_measures: [
                "Warm up thoroughly (10-15 min)",
                "Antagonist training (push exercises)",
                "Finger care: ice after sessions, avoid crimping when tired",
                "Listen to your body: rest when feeling pain",
                age > 35 ? "Extra recovery time between sessions" : "Maintain consistent training schedule"
            ]
        },
        injury_prevention_tips: [
            "Progressive overload: increase load by max 10% per week",
            "Periodization: include deload weeks every 3-4 weeks",
            "Mobility: stretch shoulders, wrists, fingers daily",
            "Balanced training: don't neglect antagonist muscles"
        ]
    }, null, 2);
}
/**
 * Generate periodized training plan
 */
function generateTrainingPlan(params) {
    const { current_max_grade, goal_grade, weeks_available, sessions_per_week, weaknesses = [] } = params;
    const currentNumeric = gradeToNumeric(current_max_grade);
    const goalNumeric = gradeToNumeric(goal_grade);
    if (currentNumeric === null || goalNumeric === null) {
        return JSON.stringify({
            error: "Invalid V-grade provided"
        }, null, 2);
    }
    const gradeGap = goalNumeric - currentNumeric;
    if (gradeGap < 0) {
        return JSON.stringify({
            error: "Goal grade is lower than current grade",
            suggestion: "Set a higher target grade"
        }, null, 2);
    }
    if (gradeGap === 0) {
        return JSON.stringify({
            message: "You're already at your goal grade!",
            suggestion: "Consider consolidating this grade or setting a higher goal"
        }, null, 2);
    }
    // Realistic progress: typically 1 grade every 8-12 weeks for intermediate/advanced
    const weeksPerGrade = currentNumeric < 5 ? 6 : currentNumeric < 8 ? 10 : 14;
    const estimatedWeeksNeeded = gradeGap * weeksPerGrade;
    const realistic = weeks_available >= estimatedWeeksNeeded * 0.8;
    // Plan structure: base phase -> strength phase -> power phase -> peaking -> deload
    const phases = [];
    if (weeks_available >= 8) {
        const baseWeeks = Math.floor(weeks_available * 0.3);
        const strengthWeeks = Math.floor(weeks_available * 0.3);
        const powerWeeks = Math.floor(weeks_available * 0.25);
        const peakWeeks = Math.max(1, weeks_available - baseWeeks - strengthWeeks - powerWeeks - 1);
        const deloadWeeks = 1;
        phases.push({
            phase: "Base Building",
            weeks: baseWeeks,
            focus: "Volume and technique",
            sessions: [
                `${sessions_per_week} sessions/week`,
                `Focus: ${current_max_grade} and below`,
                "High volume (20-30 routes per session)",
                "Work on weaknesses: " + (weaknesses.join(", ") || "footwork, body positioning")
            ]
        }, {
            phase: "Strength Development",
            weeks: strengthWeeks,
            focus: "Max strength and finger power",
            sessions: [
                `${sessions_per_week} sessions/week`,
                `Focus: ${current_max_grade} to ${numericToGrade(currentNumeric + Math.floor(gradeGap / 2))}`,
                "Add hangboard: max hangs 3x/week",
                "Limit routes: 10-15 quality attempts",
                "Antagonist training 2x/week"
            ]
        }, {
            phase: "Power & Intensity",
            weeks: powerWeeks,
            focus: "Power endurance and projecting",
            sessions: [
                `${sessions_per_week} sessions/week`,
                `Project ${numericToGrade(goalNumeric - 1)} and ${goal_grade}`,
                "Campus board work 2x/week",
                "Limit boulders with effort tracking",
                "Film attempts for beta refinement"
            ]
        }, {
            phase: "Peaking",
            weeks: peakWeeks,
            focus: "Send your goal grade",
            sessions: [
                `${Math.max(2, sessions_per_week - 1)} sessions/week`,
                `100% focus on ${goal_grade}`,
                "Fresh attempts only",
                "Taper volume by 30-40%",
                "Maintain finger strength with light hangs"
            ]
        }, {
            phase: "Deload/Recovery",
            weeks: deloadWeeks,
            focus: "Active recovery",
            sessions: [
                "2-3 easy sessions",
                `Climb at ${numericToGrade(currentNumeric - 2)} and below`,
                "Focus on movement quality",
                "Mobility and rehab exercises"
            ]
        });
    }
    else {
        // Short plan (< 8 weeks): simplified approach
        phases.push({
            phase: "Concentrated Training",
            weeks: weeks_available - 1,
            focus: "Structured progression",
            sessions: [
                `${sessions_per_week} sessions/week`,
                `Week 1-2: Consolidate ${current_max_grade}`,
                `Week 3-4: Project ${numericToGrade(currentNumeric + 1)}`,
                `Week 5+: Attempt ${goal_grade}`,
                "Add hangboard if time permits"
            ]
        }, {
            phase: "Deload",
            weeks: 1,
            focus: "Recovery before goal attempts",
            sessions: ["Light climbing", "Mobility work"]
        });
    }
    return JSON.stringify({
        training_plan: {
            current_grade: current_max_grade,
            goal_grade: goal_grade,
            grade_improvement: `+${gradeGap} grades`,
            duration: `${weeks_available} weeks`,
            sessions_per_week,
            realistic_assessment: realistic
                ? "Goal is achievable with consistent training"
                : `⚠️ Goal is ambitious. Typical timeline: ${estimatedWeeksNeeded} weeks. Stay patient and focus on process.`
        },
        phases,
        key_principles: [
            "Progressive overload: increase difficulty gradually",
            "Periodization: vary intensity across weeks",
            "Recovery: take deload weeks every 3-4 weeks",
            "Specificity: project routes similar to your goal",
            "Consistency: maintain regular training schedule"
        ],
        success_metrics: [
            `Flash ${current_max_grade} consistently`,
            `Redpoint ${numericToGrade(currentNumeric + 1)} within 3-5 sessions`,
            `Send ${goal_grade} at end of plan`,
            "No injuries or setbacks",
            "Maintain motivation and enjoyment"
        ]
    }, null, 2);
}
// ============================================================================
// MCP Server Setup
// ============================================================================
const server = new Server({
    name: "training-analytics-server",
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
        name: "calculate_progress_curve",
        description: "Analyze training sessions to calculate progress curve, volume stats, and trend analysis. Helps identify plateaus and measure improvement over time.",
        inputSchema: {
            type: "object",
            properties: {
                sessions: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            date: { type: "string", description: "Session date (YYYY-MM-DD)" },
                            duration_minutes: { type: "number", description: "Duration in minutes" },
                            routes_completed: { type: "number", description: "Routes completed" },
                            max_grade: { type: "string", description: "Max grade (V-Scale)" },
                            average_grade: { type: "string", description: "Average grade (V-Scale)" },
                            rest_quality: { type: "number", minimum: 1, maximum: 5, description: "Rest quality (1-5)" },
                            perceived_exertion: { type: "number", minimum: 1, maximum: 10, description: "RPE (1-10)" },
                            injuries_reported: { type: "array", items: { type: "string" }, description: "Injuries" }
                        },
                        required: ["date", "duration_minutes", "routes_completed", "max_grade", "average_grade", "rest_quality", "perceived_exertion"]
                    }
                },
                analysis_window_days: { type: "number", description: "Days to analyze (default: 90)" }
            },
            required: ["sessions"]
        }
    },
    {
        name: "assess_training_load",
        description: "Assess training load using acute:chronic workload ratio. Prevents overtraining and optimizes recovery.",
        inputSchema: {
            type: "object",
            properties: {
                sessions: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            date: { type: "string" },
                            duration_minutes: { type: "number" },
                            routes_completed: { type: "number" },
                            max_grade: { type: "string" },
                            average_grade: { type: "string" },
                            rest_quality: { type: "number", minimum: 1, maximum: 5 },
                            perceived_exertion: { type: "number", minimum: 1, maximum: 10 },
                            injuries_reported: { type: "array", items: { type: "string" } }
                        },
                        required: ["date", "duration_minutes", "routes_completed", "max_grade", "average_grade", "rest_quality", "perceived_exertion"]
                    }
                },
                athlete_experience: {
                    type: "string",
                    enum: ["beginner", "intermediate", "advanced", "elite"],
                    description: "Experience level"
                }
            },
            required: ["sessions", "athlete_experience"]
        }
    },
    {
        name: "predict_injury_risk",
        description: "Predict injury risk based on training patterns, load changes, and recovery quality. Provides early warning signs.",
        inputSchema: {
            type: "object",
            properties: {
                sessions: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            date: { type: "string" },
                            duration_minutes: { type: "number" },
                            routes_completed: { type: "number" },
                            max_grade: { type: "string" },
                            average_grade: { type: "string" },
                            rest_quality: { type: "number", minimum: 1, maximum: 5 },
                            perceived_exertion: { type: "number", minimum: 1, maximum: 10 },
                            injuries_reported: { type: "array", items: { type: "string" } }
                        },
                        required: ["date", "duration_minutes", "routes_completed", "max_grade", "average_grade", "rest_quality", "perceived_exertion"]
                    }
                },
                age: { type: "number", description: "Climber age" },
                injury_history: { type: "array", items: { type: "string" }, description: "Past injuries" }
            },
            required: ["sessions"]
        }
    },
    {
        name: "generate_training_plan",
        description: "Generate a periodized training plan to progress from current grade to goal grade. Includes phases, weekly structure, and success metrics.",
        inputSchema: {
            type: "object",
            properties: {
                current_max_grade: { type: "string", description: "Current max grade (V-Scale)" },
                goal_grade: { type: "string", description: "Target grade (V-Scale)" },
                weeks_available: { type: "number", minimum: 4, maximum: 52, description: "Training weeks" },
                sessions_per_week: { type: "number", minimum: 2, maximum: 6, description: "Sessions/week" },
                weaknesses: { type: "array", items: { type: "string" }, description: "Areas to improve" }
            },
            required: ["current_max_grade", "goal_grade", "weeks_available", "sessions_per_week"]
        }
    }
];
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "calculate_progress_curve": {
                const params = CalculateProgressSchema.parse(args);
                const result = calculateProgress(params);
                return { content: [{ type: "text", text: result }] };
            }
            case "assess_training_load": {
                const params = AssessTrainingLoadSchema.parse(args);
                const result = assessTrainingLoad(params);
                return { content: [{ type: "text", text: result }] };
            }
            case "predict_injury_risk": {
                const params = PredictInjuryRiskSchema.parse(args);
                const result = predictInjuryRisk(params);
                return { content: [{ type: "text", text: result }] };
            }
            case "generate_training_plan": {
                const params = GenerateTrainingPlanSchema.parse(args);
                const result = generateTrainingPlan(params);
                return { content: [{ type: "text", text: result }] };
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
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Training Analytics MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
