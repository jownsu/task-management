/* NEXT */
import type { Metadata } from "next";

/* COMPONENTS */
import Providers from "@/components/providers";

/* PLUGINS */
import { Inter, Space_Grotesk } from "next/font/google";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NuqsAdapter } from "nuqs/adapters/next/app";

/* STYLES */
import "./globals.css";

const jakarta = Inter({
	variable: "--font-jakarta",
	subsets: ["latin"]
});

const spaceGrotesk = Space_Grotesk({
	variable: "--font-space-grotesk",
	subsets: ["latin"],
	weight: ["500", "600", "700"]
});

export const metadata: Metadata = {
	title: "FlowBoard",
	description: "A multi-board productivity app for managing tasks, habits, and more."
};

export default function RootLayout({
	children
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body
				className={`${jakarta.variable} ${spaceGrotesk.variable} bg-background flex flex-col gap-[16] min-h-screen`}
			>
				<NuqsAdapter>
					<Providers>
						{children}
						<ReactQueryDevtools initialIsOpen={false} />
					</Providers>
				</NuqsAdapter>
			</body>
		</html>
	);
}
