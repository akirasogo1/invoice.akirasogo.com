"use client";

import type { ComponentType, SVGProps } from "react";
import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Copy } from "lucide-react";

type LinkButtonProps = {
    icon?: ComponentType<SVGProps<SVGSVGElement>>;
    label: string;
    subLabel?: string;
    href: string;
    isCopy?: boolean;
    isWhite?: boolean;
};

const LinkButton = ({
    icon: Icon,
    label,
    subLabel,
    href,
    isCopy,
    isWhite,
}: LinkButtonProps) => {
    return (
        <motion.a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative flex w-full cursor-pointer items-center justify-between border p-2 transition-all duration-200 shadow-sm hover:shadow-md
                ${isCopy
                    ? "bg-neutral-900 border-neutral-900 text-white hover:bg-black hover:border-black"
                    : isWhite
                        ? "bg-neutral-100 border-neutral-200 hover:bg-neutral-200"
                        : "bg-white border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                }`}
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center transition-colors duration-200">
                    {Icon ? (
                        <Icon
                            strokeWidth={1.5}
                            className={`h-5 w-5 transition-colors ${isCopy ? "text-neutral-200" : isWhite ? "text-black" : "text-neutral-500 group-hover:text-neutral-700"}`}
                        />
                    ) : null}
                </div>
                <div className="flex flex-col items-start gap-0.5">
                    <span
                        className={`font-inter text-sm font-normal tracking-tight transition-colors ${isCopy ? "text-white" : isWhite ? "text-black font-medium" : "text-neutral-700 group-hover:text-black"}`}
                    >
                        {label}
                    </span>
                    {subLabel ? (
                        <span
                            className={`font-inter text-xs transition-colors ${isCopy ? "text-neutral-400" : isWhite ? "text-neutral-500" : "text-neutral-400 group-hover:text-neutral-600"}`}
                        >
                            {subLabel}
                        </span>
                    ) : null}
                </div>
            </div>

            <div
                className={`transition-colors ${isCopy ? "text-neutral-400" : isWhite ? "text-black" : "text-neutral-400 group-hover:text-neutral-600"}`}
            >
                {isCopy ? <Copy size={18} /> : <ArrowUpRight size={18} />}
            </div>
        </motion.a>
    );
};

export default LinkButton;
