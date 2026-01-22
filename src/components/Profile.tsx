"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const Profile = () => {
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        const initialUpdate = setTimeout(() => setTime(new Date()), 0);
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => {
            clearTimeout(initialUpdate);
            clearInterval(timer);
        };
    }, []);

    const formatDate = (date: Date | null) => {
        if (!date) return "";
        return date.toLocaleDateString("en-GB", {
            timeZone: "Europe/London",
            day: "numeric",
            month: "short",
        });
    };

    const formatTime = (date: Date | null) => {
        if (!date) return "";
        return date.toLocaleTimeString("en-GB", {
            timeZone: "Europe/London",
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZoneName: "short",
        });
    };

    return (
        <div className="flex flex-col items-center gap-4 selection:bg-neutral-800 selection:text-white">
            <motion.div
                className="relative flex aspect-[4/5] w-64 items-center justify-center overflow-hidden bg-neutral-900"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <div className="absolute inset-0 animate-pulse bg-neutral-900" />
                <Image
                    src="/profile.jpg"
                    alt="Ken Kai"
                    fill
                    sizes="256px"
                    className="object-cover opacity-90 mix-blend-normal transition-opacity duration-700 hover:opacity-100"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/80 to-transparent" />
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="flex flex-col items-center gap-2"
            >
                <h1 className="font-inter text-lg font-medium tracking-tight text-neutral-900 md:text-xl">
                    Akira Sogo
                </h1>
                <p className="max-w-[20rem] text-center font-inter text-xs text-neutral-600">
                    Developer building automated solutions.
                </p>
                {time ? (
                    <p className="font-inter text-xs tracking-wide text-neutral-500">
                        London • {formatDate(time)} • {formatTime(time)}
                    </p>
                ) : null}
            </motion.div>
        </div>
    );
};

export default Profile;
