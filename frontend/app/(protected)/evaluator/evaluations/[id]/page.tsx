'use client';

import { useState, useEffect, use } from 'react';
import { getEvaluationsForEvaluator } from '../../../../../services/evaluator';
import BackButton from '../../../../../components/BackButton';
import Link from 'next/link';

export default function EvaluatorAssignmentsPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const evaluationId = parseInt(resolvedParams.id);
    const [evaluation, setEvaluation] = useState<any>(null);
    const [assignments, setAssignments] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getEvaluationsForEvaluator(evaluationId);
                if (res.status === 'success') {
                    setEvaluation(res.data.evaluation);
                    setAssignments(res.data.assignments || []);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [evaluationId]);

    if (!evaluation) return <div>Loading...</div>;

    // Calculate total indicators to compute progress
    const totalIndicators = evaluation.topics?.reduce((acc: number, topic: any) => acc + (topic.indicators?.length || 0), 0) || 0;

    return (
        <div>
            <div className="mb-6"><BackButton label="รายการการประเมิน" /></div>

            <div className="bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-700 mb-6">
                <h1 className="text-2xl font-bold text-slate-100">{evaluation.name}</h1>
                <p className="text-sm text-slate-400 mt-2">
                    เริ่ม {new Date(evaluation.startAt).toLocaleDateString()} - สิ้นสุด {new Date(evaluation.endAt).toLocaleDateString()}
                </p>
            </div>

            <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
                <table className="min-w-full divide-y divide-slate-700">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">ลำดับ</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">ชื่อผู้รับการประเมิน</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">สถานะการแนบหลักฐาน</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">ความคืบหน้าการประเมิน</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-slate-300 uppercase">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {assignments.map((assignment, index) => {
                            const scoredCount = assignment.results?.length || 0;
                            const progress = totalIndicators > 0 ? (scoredCount / totalIndicators) * 100 : 0;
                            const isCompleted = scoredCount === totalIndicators && totalIndicators > 0;

                            return (
                                <tr key={assignment.id} className="hover:bg-slate-700">
                                    <td className="px-6 py-4 text-sm text-slate-400">{index + 1}</td>
                                    <td className="px-6 py-4 text-sm font-medium text-slate-100">{assignment.evaluatee?.name}</td>
                                    <td className="px-6 py-4 text-sm text-slate-400">รอตรวจสอบหลักฐาน</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-full bg-slate-700 rounded-full h-2 min-w-[100px] max-w-[200px]">
                                                <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
                                            </div>
                                            <span className="text-xs text-slate-400">{scoredCount}/{totalIndicators}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {isCompleted ? (
                                            <Link href={`/evaluator/assignment/${assignment.id}/result`} className="inline-flex items-center gap-2 px-3 py-1.5 text-green-400 bg-green-900/40 rounded-md hover:bg-green-800/60 text-sm font-medium transition">
                                                ✓ ดูผลการประเมิน
                                            </Link>
                                        ) : (
                                            <Link href={`/evaluator/assignment/${assignment.id}`} className="inline-flex items-center gap-2 px-3 py-1.5 text-primary-400 bg-primary-900/40 rounded-md hover:bg-primary-800/60 text-sm font-medium transition">
                                                เริ่มประเมิน
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                        {assignments.length === 0 && (
                            <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">ไม่มีข้อมูล</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
