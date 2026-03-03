'use client';

import { useState, useEffect } from 'react';
import { getEvaluationsForEvaluator } from '../../../../services/evaluator';
import BackButton from '../../../../components/BackButton';
import Link from 'next/link';
import { Users } from 'lucide-react';

export default function EvaluatorEvaluationsPage() {
    const [evaluations, setEvaluations] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getEvaluationsForEvaluator();
                if (res.status === 'success') {
                    // Assuming backend returns an array of unique evaluations from assignments
                    setEvaluations(res.data.evaluations || []);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    return (
        <div>
            <div className="mb-6"><BackButton /></div>
            <h1 className="text-2xl font-bold text-slate-100 mb-6">รายการแบบประเมินที่ได้รับมอบหมาย</h1>

            <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
                <table className="min-w-full divide-y divide-slate-700">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">ลำดับ</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">ชื่อการประเมิน</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-slate-300 uppercase">จัดการคู่ประเมิน</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {evaluations.map((ev, index) => (
                            <tr key={ev.id} className="hover:bg-slate-700">
                                <td className="px-6 py-4 text-sm text-slate-400">{index + 1}</td>
                                <td className="px-6 py-4 text-sm font-medium text-slate-100">{ev.name}</td>
                                <td className="px-6 py-4 text-center">
                                    <Link
                                        href={`/evaluator/evaluations/${ev.id}`}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-900/40 text-primary-400 rounded-md hover:bg-primary-800/60 transition whitespace-nowrap text-sm font-medium"
                                    >
                                        <Users size={16} />
                                        จัดการคู่ประเมิน
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {evaluations.length === 0 && (
                            <tr>
                                <td colSpan={3} className="px-6 py-8 text-center text-slate-400">ไม่มีข้อมูล</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
