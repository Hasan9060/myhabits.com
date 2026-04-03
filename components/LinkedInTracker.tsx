'use client';

import { useState, useEffect } from 'react';

interface Connection {
    id: string;
    name: string;
    role: string;
    company: string;
    date: string;
    status: 'pending' | 'accepted' | 'rejected';
}

interface Post {
    id: string;
    title: string;
    engagement: number;
    date: string;
}

interface LinkedInData {
    connections: number;
    profileViews: number;
    weeklyGoal: number;
    lastPostDate: string;
    streak: number;
}

const LINKEDIN_KEY = 'linkedin-data';
const CONNECTIONS_KEY = 'linkedin-connections';
const POSTS_KEY = 'linkedin-posts';

export default function LinkedInTracker() {
    const [data, setData] = useState<LinkedInData>({
        connections: 0,
        profileViews: 0,
        weeklyGoal: 10,
        lastPostDate: '',
        streak: 0
    });
    const [connections, setConnections] = useState<Connection[]>([]);
    const [posts, setPosts] = useState<Post[]>([]);
    const [isAddingConnection, setIsAddingConnection] = useState(false);
    const [isAddingPost, setIsAddingPost] = useState(false);
    const [newConnection, setNewConnection] = useState({ name: '', role: '', company: '' });
    const [newPost, setNewPost] = useState({ title: '', engagement: 0 });

    useEffect(() => {
        const savedData = localStorage.getItem(LINKEDIN_KEY);
        if (savedData) setData(JSON.parse(savedData));

        const savedConnections = localStorage.getItem(CONNECTIONS_KEY);
        if (savedConnections) setConnections(JSON.parse(savedConnections));

        const savedPosts = localStorage.getItem(POSTS_KEY);
        if (savedPosts) setPosts(JSON.parse(savedPosts));
    }, []);

    const saveData = (updated: LinkedInData) => {
        setData(updated);
        localStorage.setItem(LINKEDIN_KEY, JSON.stringify(updated));
    };

    const saveConnections = (updated: Connection[]) => {
        setConnections(updated);
        localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(updated));
    };

    const savePosts = (updated: Post[]) => {
        setPosts(updated);
        localStorage.setItem(POSTS_KEY, JSON.stringify(updated));
    };

    const handleAddConnection = () => {
        if (!newConnection.name.trim()) return;

        const connection: Connection = {
            id: Date.now().toString(),
            name: newConnection.name,
            role: newConnection.role,
            company: newConnection.company,
            date: new Date().toISOString().split('T')[0],
            status: 'pending'
        };

        saveConnections([...connections, connection]);
        setNewConnection({ name: '', role: '', company: '' });
        setIsAddingConnection(false);
    };

    const updateConnectionStatus = (id: string, status: Connection['status']) => {
        const updated = connections.map(c => c.id === id ? { ...c, status } : c);
        saveConnections(updated);

        // Update connection count
        if (status === 'accepted') {
            saveData({ ...data, connections: data.connections + 1 });
        }
    };

    const handleAddPost = () => {
        if (!newPost.title.trim()) return;

        const post: Post = {
            id: Date.now().toString(),
            title: newPost.title,
            engagement: newPost.engagement,
            date: new Date().toISOString().split('T')[0]
        };

        savePosts([post, ...posts]);

        // Update streak
        const today = new Date().toISOString().split('T')[0];
        const lastPost = new Date(data.lastPostDate);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = yesterday.toISOString().split('T')[0];

        let newStreak = data.streak;
        if (data.lastPostDate === yesterdayKey) {
            newStreak++;
        } else if (data.lastPostDate !== today) {
            newStreak = 1;
        }

        saveData({
            ...data,
            lastPostDate: today,
            streak: newStreak
        });

        setNewPost({ title: '', engagement: 0 });
        setIsAddingPost(false);
    };

    const getWeeklyConnections = () => {
        const weekData = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];

            const count = connections.filter(c => c.date === dateKey && c.status === 'accepted').length;
            weekData.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                count
            });
        }
        return weekData;
    };

    const weeklyConnections = getWeeklyConnections();
    const thisWeekConnections = weeklyConnections.reduce((sum, day) => sum + day.count, 0);

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-blue-600 mb-1 block">Career</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">LinkedIn</h2>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-gradient-to-br from-blue-600/20 to-blue-400/10 border border-blue-500/30 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">👥</span>
                        <span className="text-[8px] text-blue-400 font-bold">TOTAL</span>
                    </div>
                    <p className="text-2xl font-black text-white">{data.connections}</p>
                    <p className="text-[9px] text-gray-500">Connections</p>
                </div>
                <div className="bg-gradient-to-br from-purple-600/20 to-purple-400/10 border border-purple-500/30 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">👀</span>
                        <span className="text-[8px] text-purple-400 font-bold">WEEKLY</span>
                    </div>
                    <p className="text-2xl font-black text-white">{thisWeekConnections}</p>
                    <p className="text-[9px] text-gray-500">New This Week</p>
                </div>
                <div className="bg-gradient-to-br from-orange-600/20 to-orange-400/10 border border-orange-500/30 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">📝</span>
                        <span className="text-[8px] text-orange-400 font-bold">STREAK</span>
                    </div>
                    <p className="text-2xl font-black text-white">{data.streak}</p>
                    <p className="text-[9px] text-gray-500">Post Streak</p>
                </div>
            </div>

            {/* Weekly Goal Progress */}
            <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-white">Weekly Connection Goal</span>
                    <span className="text-xs text-gray-400">{thisWeekConnections}/{data.weeklyGoal}</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 bg-black rounded-full overflow-hidden border border-white/5">
                        <div
                            className={`h-full transition-all ${thisWeekConnections >= data.weeklyGoal ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${Math.min((thisWeekConnections / data.weeklyGoal) * 100, 100)}%` }}
                        />
                    </div>
                    <span className="text-xs font-bold text-white">{Math.round((thisWeekConnections / data.weeklyGoal) * 100)}%</span>
                </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                    onClick={() => setIsAddingConnection(true)}
                    className="p-4 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 rounded-2xl transition-all active:scale-95"
                >
                    <div className="text-2xl mb-1">🤝</div>
                    <p className="text-[10px] font-bold text-blue-400">Add Connection</p>
                </button>
                <button
                    onClick={() => setIsAddingPost(true)}
                    className="p-4 bg-green-600/10 hover:bg-green-600/20 border border-green-500/30 rounded-2xl transition-all active:scale-95"
                >
                    <div className="text-2xl mb-1">📝</div>
                    <p className="text-[10px] font-bold text-green-400">Log Post</p>
                </button>
            </div>

            {/* Add Connection Modal */}
            {isAddingConnection && (
                <div className="mb-6 p-5 bg-white/[0.03] backdrop-blur-xl border border-blue-500/30 rounded-2xl animate-slide-down">
                    <h4 className="text-sm font-bold text-white mb-4">New Connection</h4>
                    <div className="space-y-3 mb-4">
                        <input
                            type="text"
                            value={newConnection.name}
                            onChange={(e) => setNewConnection({ ...newConnection, name: e.target.value })}
                            placeholder="Name"
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            value={newConnection.role}
                            onChange={(e) => setNewConnection({ ...newConnection, role: e.target.value })}
                            placeholder="Role (e.g., Software Engineer)"
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            value={newConnection.company}
                            onChange={(e) => setNewConnection({ ...newConnection, company: e.target.value })}
                            placeholder="Company"
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setIsAddingConnection(false)} className="flex-1 py-3 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Cancel
                        </button>
                        <button onClick={handleAddConnection} className="flex-1 py-3 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Add
                        </button>
                    </div>
                </div>
            )}

            {/* Add Post Modal */}
            {isAddingPost && (
                <div className="mb-6 p-5 bg-white/[0.03] backdrop-blur-xl border border-green-500/30 rounded-2xl animate-slide-down">
                    <h4 className="text-sm font-bold text-white mb-4">Log New Post</h4>
                    <div className="space-y-3 mb-4">
                        <input
                            type="text"
                            value={newPost.title}
                            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                            placeholder="Post topic/title"
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                        />
                        <input
                            type="number"
                            value={newPost.engagement}
                            onChange={(e) => setNewPost({ ...newPost, engagement: parseInt(e.target.value) || 0 })}
                            placeholder="Engagement (likes + comments)"
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setIsAddingPost(false)} className="flex-1 py-3 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Cancel
                        </button>
                        <button onClick={handleAddPost} className="flex-1 py-3 bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Log
                        </button>
                    </div>
                </div>
            )}

            {/* Weekly Chart */}
            <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4 mb-6">
                <h4 className="text-xs font-bold text-gray-400 mb-3">THIS WEEK</h4>
                <div className="flex items-end justify-between gap-2 h-24">
                    {weeklyConnections.map((day, idx) => (
                        <div key={day.day} className="flex flex-col items-center gap-1 flex-1">
                            <div className="relative w-full flex flex-col justify-end h-16">
                                <div
                                    className={`w-full rounded-t-md transition-all ${day.count > 0 ? 'bg-blue-500' : 'bg-white/5'}`}
                                    style={{ height: day.count > 0 ? `${Math.max(day.count * 20, 20)}%` : '20%' }}
                                />
                                {day.count > 0 && (
                                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] font-bold text-white">
                                        {day.count}
                                    </span>
                                )}
                            </div>
                            <span className="text-[8px] text-gray-600">{day.day}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Connections */}
            {connections.length > 0 && (
                <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-gray-400 mb-3">RECENT CONNECTIONS</h4>
                    <div className="space-y-2">
                        {connections.slice(0, 5).map(conn => (
                            <div key={conn.id} className="flex items-center justify-between p-2 bg-black/40 rounded-xl">
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-white">{conn.name}</p>
                                    <p className="text-[9px] text-gray-500">{conn.role} {conn.company && `@ ${conn.company}`}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={conn.status}
                                        onChange={(e) => updateConnectionStatus(conn.id, e.target.value as Connection['status'])}
                                        className={`text-[9px] px-2 py-1 rounded-lg font-bold ${
                                            conn.status === 'accepted' ? 'bg-green-500/20 text-green-400' :
                                            conn.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                            'bg-red-500/20 text-red-400'
                                        }`}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="accepted">Accepted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
