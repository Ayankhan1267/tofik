'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Image from 'next/image'
import { BrainCircuit, Package, Camera, ClipboardList } from 'lucide-react'

const formatLabel = (key) => {
    if (!key) return ''
    const result = key.replace(/([A-Z])/g, ' $1')
    return result.charAt(0).toUpperCase() + result.slice(1)
}

const ScoreBar = ({ score, max = 10 }) => {
    const pct = Math.min(100, Math.round((score / max) * 100))
    const color = pct <= 30 ? '#22c55e' : pct <= 60 ? '#f59e0b' : '#ef4444'
    return (
        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
        </div>
    )
}

const CameraParam = ({ label, data }) => {
    if (!data) return null
    const score = data.score ?? data.percentage ?? null
    const displayLabel = data.label || (score !== null ? `${score}/10` : data.level || data.impact || data.reportedAge ? `Reported: ${data.reportedAge} / Est: ${data.estimatedSkinAge}` : '')
    return (
        <div className="p-3 bg-white rounded-lg border">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">{formatLabel(label)}</span>
                <span className="text-xs font-bold text-gray-500">{displayLabel}</span>
            </div>
            {score !== null && <ScoreBar score={score} max={label === 'hydrationEstimate' ? 100 : 10} />}
            {data.note && <p className="text-xs text-gray-500 mt-1">{data.note}</p>}
            {data.zones && <p className="text-xs text-gray-500 mt-1">Zones: {data.zones.join(', ')}</p>}
        </div>
    )
}

const AIAnalysisDisplay = ({ aiData, aiRecommendations, cameraAnalysis, userQuizData }) => {
    const filteredAiData = aiData ? Object.entries(aiData).filter(([key]) => key !== 'extractedAt') : []

    const cameraParams = cameraAnalysis
        ? Object.entries(cameraAnalysis).filter(([key]) => key !== 'analysedAt' && key !== '_id')
        : []

    const quizFields = userQuizData
        ? Object.entries(userQuizData).filter(([key]) => !['answeredAt', '_id'].includes(key))
        : []

    const hasAnything = filteredAiData.length > 0 || (aiRecommendations?.length > 0) || cameraParams.length > 0 || quizFields.length > 0

    if (!hasAnything) return null

    return (
        <div className="space-y-6">
            {/* Quiz Answers */}
            {quizFields.length > 0 && (
                <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="w-5 h-5 text-blue-600" />
                            <span>Patient Quiz Answers</span>
                        </CardTitle>
                        <CardDescription>Self-reported skin data collected during the quiz</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {quizFields.map(([key, value]) => (
                                <div key={key} className="p-3 bg-white rounded-lg border">
                                    <span className="text-xs font-medium text-gray-500 block">{formatLabel(key)}</span>
                                    <span className="text-sm font-semibold text-gray-800">
                                        {Array.isArray(value) ? value.join(', ') : String(value ?? '—')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Camera 20-Point Analysis */}
            {cameraParams.length > 0 && (
                <Card className="bg-teal-50 border-teal-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Camera className="w-5 h-5 text-teal-600" />
                            <span>AI Camera Analysis (20-Point)</span>
                        </CardTitle>
                        <CardDescription>GPT-4o visual analysis from 5 facial angle captures</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Overall Skin Index highlight */}
                        {cameraAnalysis?.overallSkinIndex && (
                            <div className="mb-4 p-4 bg-white rounded-xl border-2 border-teal-300 text-center">
                                <p className="text-sm text-gray-500 mb-1">Overall Skin Index</p>
                                <p className="text-4xl font-bold text-teal-600">{cameraAnalysis.overallSkinIndex.score}<span className="text-lg text-gray-400">/10</span></p>
                                <p className="text-lg font-semibold mt-1">Grade: {cameraAnalysis.overallSkinIndex.grade}</p>
                                {cameraAnalysis.overallSkinIndex.summary && (
                                    <p className="text-sm text-gray-600 mt-2">{cameraAnalysis.overallSkinIndex.summary}</p>
                                )}
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {cameraParams
                                .filter(([key]) => key !== 'overallSkinIndex')
                                .map(([key, value]) => (
                                    <CameraParam key={key} label={key} data={value} />
                                ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Legacy AI Extracted Details */}
            {filteredAiData.length > 0 && (
                <Card className="bg-gray-50 border-gray-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BrainCircuit className="w-6 h-6 text-gray-700" />
                            <span>AI Generated Analysis</span>
                        </CardTitle>
                        <CardDescription>Initial analysis generated by AI based on patient's submission</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                            {filteredAiData.map(([key, value]) => (
                                <div key={key} className="flex flex-col">
                                    <span className="text-sm font-medium text-gray-500">{formatLabel(key)}</span>
                                    <span className="text-md font-semibold text-gray-800">
                                        {Array.isArray(value) ? value.join(', ') : String(value)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* AI Recommended Products */}
            {aiRecommendations && aiRecommendations.length > 0 && (
                <Card className="bg-gray-50 border-gray-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="w-6 h-6 text-gray-700" />
                            <span>AI Recommended Products</span>
                        </CardTitle>
                        <CardDescription>Automatically recommended for the patient</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {aiRecommendations.map((rec) => (
                            <div key={rec.product._id} className="p-4 border rounded-lg bg-white flex flex-col md:flex-row gap-4">
                                <div className="flex-shrink-0">
                                    <Image
                                        src={rec.product.images?.find(img => img.isPrimary)?.url || rec.product.images?.[0]?.url || '/images/product-placeholder.png'}
                                        alt={rec.product.name}
                                        width={80}
                                        height={80}
                                        className="rounded-md object-cover w-20 h-20"
                                    />
                                </div>
                                <div className="flex-grow">
                                    <h4 className="font-bold text-gray-800">{rec.product.name}</h4>
                                    <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

export default AIAnalysisDisplay
