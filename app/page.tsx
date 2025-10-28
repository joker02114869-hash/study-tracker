'use client';
import { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer
} from 'recharts';

interface Task {
    id: number;
    title: string;
    hours: number;
    note: string;
    date: string;
}

export default function Home() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [title, setTitle] = useState('');
    const [hours, setHours] = useState<number>(0);
    const [note, setNote] = useState('');

    // 🔹 データ読み込み
    useEffect(() => {
        const saved = localStorage.getItem('tasks');
        if (saved) setTasks(JSON.parse(saved));
    }, []);

    // 🔹 データ保存
    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    const addTask = () => {
        if (!title || hours <= 0) return;
        const today = new Date().toISOString().split('T')[0];
        const newTask = { id: Date.now(), title, hours, note, date: today };
        setTasks([...tasks, newTask]);
        setTitle('');
        setHours(0);
        setNote('');
    };

    const removeTask = (id: number) => {
        setTasks(tasks.filter((t) => t.id !== id));
    };

    const groupedByDate = tasks.reduce((acc: Record<string, number>, task) => {
        acc[task.date] = (acc[task.date] || 0) + task.hours;
        return acc;
    }, {});

    const graphData = Object.entries(groupedByDate)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-7) // 直近7日
        .map(([date, hours]) => ({ date, hours }));

    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter((t) => t.date === today);
    const totalHours = todayTasks.reduce((acc, t) => acc + t.hours, 0);

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6">
            <h1 className="text-3xl font-bold mb-6 text-center">🎮 学習進捗トラッカー</h1>

            <div className="bg-gray-800 p-4 rounded-xl mb-6">
                <h2 className="text-xl mb-2 font-semibold">今日の学習を記録</h2>
                <input
                    type="text"
                    placeholder="タスク名（例：UE5 Section3）"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 mb-2 text-black rounded"
                />
                <input
                    type="number"
                    placeholder="学習時間（h）"
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full p-2 mb-2 text-black rounded"
                />
                <textarea
                    placeholder="メモや気づき"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-2 mb-3 text-black rounded"
                />
                <button
                    onClick={addTask}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold"
                >
                    追加
                </button>
            </div>

            <div className="mb-4">
                <h2 className="text-lg font-semibold mb-1">
                    本日の合計学習時間：{totalHours} 時間
                </h2>
                <div className="w-full bg-gray-700 rounded h-4 mb-6">
                    <div
                        className="bg-green-500 h-4 rounded"
                        style={{ width: `${Math.min(totalHours * 10, 100)}%` }}
                    ></div>
                </div>

                {/* 🔹 グラフ表示 */}
                <div className="bg-gray-800 p-4 rounded-xl">
                    <h3 className="text-lg font-semibold mb-3">📊 直近7日間の学習時間</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={graphData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                            <XAxis dataKey="date" stroke="#ccc" />
                            <YAxis stroke="#ccc" />
                            <Tooltip />
                            <Bar dataKey="hours" fill="#10b981" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <h2 className="text-xl font-bold mb-3 mt-8">🗓 今日のタスク一覧</h2>
            <ul className="space-y-3">
                {todayTasks.map((task) => (
                    <li key={task.id} className="bg-gray-800 p-3 rounded flex justify-between items-center">
                        <div>
                            <p className="font-bold">{task.title} ({task.hours}h)</p>
                            {task.note && <p className="text-sm text-gray-300 mt-1">{task.note}</p>}
                        </div>
                        <button
                            onClick={() => removeTask(task.id)}
                            className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded"
                        >
                            削除
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
