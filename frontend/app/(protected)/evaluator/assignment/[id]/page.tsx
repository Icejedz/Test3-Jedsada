'use client';

import { useState, useEffect, use } from 'react';
import { getAssignmentForEvaluator, giveScore } from '../../../../../services/evaluator';
import BackButton from '../../../../../components/BackButton';
import Swal from 'sweetalert2';
import { Save, CheckCircle2 } from 'lucide-react';

export default function EvaluatorAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const assignmentId = parseInt(resolvedParams.id);
    const [assignment, setAssignment] = useState<any>(null);
    const [scores, setScores] = useState<Record<number, number>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchAssignment = async () => {
            try {
                const res = await getAssignmentForEvaluator(assignmentId);
                if (res.status === 'success') {
                    setAssignment(res.data.assignment);

                    // pre-load existing scores
                    const initialScores: Record<number, number> = {};
                    res.data.assignment.results?.forEach((r: any) => {
                        initialScores[r.indicatorId] = r.score;
                    });
                    setScores(initialScores);
                }
            } catch (err) {
                console.error(err);
                Swal.fire('Error', 'ไม่สามารถโหลดข้อมูลแบบประเมินได้', 'error');
            }
        };
        fetchAssignment();
    }, [assignmentId]);

    if (!assignment) return <div className="p-8 text-center text-slate-400">Loading...</div>;

    const evaluation = assignment.evaluation;
    const evaluatee = assignment.evaluatee;

    const handleScoreChange = (indicatorId: number, score: number) => {
        setScores(prev => ({ ...prev, [indicatorId]: score }));
    };

    const handleSubmit = async () => {
        setSaving(true);
        let hasError = false;

        // Ensure all required indicators have scores (if needed, here we just submit what we have)
        try {
            // we can submit scores one by one or create a bulk API. Currently API is one by one upsert
            for (const indicatorIdStr of Object.keys(scores)) {
                const indicatorId = parseInt(indicatorIdStr);
                const score = scores[indicatorId];
                await giveScore(assignmentId, { indicatorId, score });
            }

            Swal.fire('สำเร็จ', 'บันทึกผลการประเมินเรียบร้อยแล้ว', 'success');
        } catch (err: any) {
            console.error(err);
            Swal.fire('Error', err.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึก', 'error');
            hasError = true;
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className="mb-6"><BackButton label="รายการประเมินที่ได้รับมอบหมาย" /></div>

            <div className="bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-700 mb-6">
                <h1 className="text-2xl font-bold text-slate-100">ประเมิน {evaluatee?.name}</h1>
                <p className="text-sm text-slate-400 mt-1">แบบประเมิน: {evaluation?.name}</p>
            </div>

            <div className="space-y-6">
                {evaluation?.topics?.map((topic: any, index: number) => (
                    <div key={topic.id} className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
                        <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-700">
                            <h2 className="text-lg font-bold text-slate-100">ส่วนที่ {index + 1}: {topic.name}</h2>
                        </div>
                        <div className="p-6">
                            {topic.indicators?.map((indicator: any, indIndex: number) => {
                                const currentScore = scores[indicator.id];
                                return (
                                    <div key={indicator.id} className="mb-6 last:mb-0 pb-6 last:pb-0 border-b border-slate-700 last:border-0">
                                        <div className="mb-3">
                                            <p className="font-medium text-slate-100">{indIndex + 1}. {indicator.name} <span className="text-xs text-primary-400 bg-primary-900/40 px-2 py-1 rounded ml-2">น้ำหนัก {indicator.weight}%</span></p>
                                            {indicator.description && <p className="text-sm text-slate-400 mt-1">{indicator.description}</p>}
                                        </div>

                                        <div className="mt-4">
                                            {indicator.type === 'SCALE_1_4' && (
                                                <div className="flex flex-wrap gap-4">
                                                    {[1, 2, 3, 4].map(scoreVal => (
                                                        <label key={scoreVal} className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all ${currentScore === scoreVal ? 'border-primary-500 bg-primary-900/40 text-primary-400 font-bold shadow-sm' : 'border-slate-600 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}>
                                                            <input
                                                                type="radio"
                                                                name={`ind-${indicator.id}`}
                                                                value={scoreVal}
                                                                checked={currentScore === scoreVal}
                                                                onChange={() => handleScoreChange(indicator.id, scoreVal)}
                                                                className="hidden"
                                                            />
                                                            ระดับ {scoreVal}
                                                        </label>
                                                    ))}
                                                </div>
                                            )}

                                            {indicator.type === 'YES_NO' && (
                                                <div className="flex flex-wrap gap-4">
                                                    <label className={`flex items-center justify-center px-6 py-3 border rounded-lg cursor-pointer transition-all ${currentScore === 1 ? 'border-green-500 bg-green-900/40 text-green-400 font-bold shadow-sm' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                                                        <input
                                                            type="radio"
                                                            name={`ind-${indicator.id}`}
                                                            value={1}
                                                            checked={currentScore === 1}
                                                            onChange={() => handleScoreChange(indicator.id, 1)}
                                                            className="hidden"
                                                        />
                                                        ใช่ / ผ่าน
                                                    </label>
                                                    <label className={`flex items-center justify-center px-6 py-3 border rounded-lg cursor-pointer transition-all ${currentScore === 0 ? 'border-red-500 bg-red-900/40 text-red-400 font-bold shadow-sm' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                                                        <input
                                                            type="radio"
                                                            name={`ind-${indicator.id}`}
                                                            value={0}
                                                            checked={currentScore === 0}
                                                            onChange={() => handleScoreChange(indicator.id, 0)}
                                                            className="hidden"
                                                        />
                                                        ไม่ใช่ / ไม่ผ่าน
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                    {saving ? 'กำลังบันทึก...' : <><Save size={20} /> บันทึกผลการประเมิน</>}
                </button>
            </div>
        </div>
    );
}
