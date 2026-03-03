'use client';

import { useState, useEffect, use } from 'react';
import { getAssignmentForEvaluator } from '../../../../../../services/evaluator';
import BackButton from '../../../../../../components/BackButton';

export default function EvaluatorAssignmentResultPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const assignmentId = parseInt(resolvedParams.id);
    const [assignment, setAssignment] = useState<any>(null);

    useEffect(() => {
        const fetchAssignment = async () => {
            try {
                const res = await getAssignmentForEvaluator(assignmentId);
                if (res.status === 'success') {
                    setAssignment(res.data.assignment);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchAssignment();
    }, [assignmentId]);

    if (!assignment) return <div className="p-8 text-center text-slate-400">Loading...</div>;

    const evaluation = assignment.evaluation;
    const evaluatee = assignment.evaluatee;

    // Map results by indicatorId for easy lookup
    const resultsMap: Record<number, number> = {};
    assignment.results?.forEach((r: any) => {
        resultsMap[r.indicatorId] = r.score;
    });

    return (
        <div>
            <div className="mb-6"><BackButton label="รายการประเมินที่ได้รับมอบหมาย" /></div>

            <div className="p-6 rounded-xl shadow-sm border border-green-800/50 mb-6 bg-green-900/20">
                <h1 className="text-2xl font-bold text-green-400">ผลการประเมิน {evaluatee?.name} (เสร็จสิ้น)</h1>
                <p className="text-sm text-green-500 mt-1">แบบประเมิน: {evaluation?.name}</p>
            </div>

            <div className="space-y-6 opacity-70">
                {evaluation?.topics?.map((topic: any, index: number) => (
                    <div key={topic.id} className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
                        <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-700">
                            <h2 className="text-lg font-bold text-slate-100">ส่วนที่ {index + 1}: {topic.name}</h2>
                        </div>
                        <div className="p-6">
                            {topic.indicators?.map((indicator: any, indIndex: number) => {
                                const currentScore = resultsMap[indicator.id];
                                return (
                                    <div key={indicator.id} className="mb-4 last:mb-0 pb-4 last:pb-0 border-b border-slate-700 last:border-0 flex justify-between items-center">
                                        <div>
                                            <p className="font-medium text-slate-100">{indIndex + 1}. {indicator.name} <span className="text-xs text-primary-400 ml-2">(น้ำหนัก {indicator.weight}%)</span></p>
                                        </div>

                                        <div className="text-right">
                                            {indicator.type === 'SCALE_1_4' && (
                                                <span className="font-bold text-lg bg-primary-900/40 text-primary-400 px-4 py-1.5 rounded-lg border border-primary-800/60">
                                                    ระดับ {currentScore || '-'}
                                                </span>
                                            )}

                                            {indicator.type === 'YES_NO' && (
                                                <span className={`font-bold text-lg px-4 py-1.5 rounded-lg border ${currentScore === 1 ? 'bg-green-900/40 text-green-400 border-green-800/60' : 'bg-red-900/40 text-red-400 border-red-800/60'}`}>
                                                    {currentScore === 1 ? 'ใช่ / ผ่าน' : (currentScore === 0 ? 'ไม่ใช่ / ไม่ผ่าน' : '-')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
