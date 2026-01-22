"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const Profile = () => {
    const [time, setTime] = useState(null);

    useEffect(() => {
        const initialUpdate = setTimeout(() => setTime(new Date()), 0);
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => {
            clearTimeout(initialUpdate);
            clearInterval(timer);
        };
    }, []);

    // Helper to format parts of the date
    const formatDate = (date) => {
        if (!date) return '';
        return date.toLocaleDateString('en-GB', {
            timeZone: 'Europe/London',
            day: 'numeric',
            month: 'short'
        });
    };

    const formatTime = (date) => {
        if (!date) return '';
        return date.toLocaleTimeString('en-GB', {
            timeZone: 'Europe/London',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        });
    };

    return (
        <div className="flex flex-col items-center gap-4 selection:bg-neutral-800 selection:text-white">
            <motion.div
                className="relative w-64 aspect-[4/5] bg-neutral-900 flex items-center justify-center overflow-hidden"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <div className="absolute inset-0 bg-neutral-900 animate-pulse" />
                <img
                    src="/profile.jpg"
                    alt="Ken Kai"
                    className="relative w-full h-full object-cover opacity-90 transition-opacity duration-700 hover:opacity-100 mix-blend-normal"
                />

                {/* Subtle inner glow/gradient for depth */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/80 to-transparent pointer-events-none" />
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="flex flex-col items-center gap-2"
            >
                <h1 className="font-inter font-medium text-lg md:text-xl text-neutral-900 tracking-tight">
                    Akira Sogo
                </h1>
                <p className="max-w-[20rem] text-center font-inter text-xs text-neutral-600">
                    Developer building automated solutions.
                </p>
                {time && (
                    <p className="font-inter text-xs text-neutral-500 tracking-wide">
                        London • {formatDate(time)} • {formatTime(time)}
                    </p>
                )}
            </motion.div>
        </div>
    );
};

export default Profile;
