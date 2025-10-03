import type { AppProps } from "next/app";
import "@/pages/globals.css"
import { NextPage } from "next";
import { ReactElement, ReactNode, useState } from "react";
import { Context as MainContext } from '@/context/MainContext'

import Head from 'next/head'

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & { // From documentation
	getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
	Component: NextPageWithLayout
}

export default function App({ Component, pageProps }: AppPropsWithLayout) {
	const [storeId, setStoreId] = useState<number>(0);
	const [storeName, setStoreName] = useState<string>("");
	const [name, setName] = useState<string>("");

	return <MainContext.Provider value={{ // Ensures global values exist on all pages
		storeId, setStoreId,
		storeName, setStoreName,
		name, setName
	}}>
		{Component.getLayout && Component.getLayout(<>
			<Head>
				<title>Yummies</title>
			</Head>
			<Component {...pageProps} />
		</>)}
		{!Component.getLayout && <>
			<Head>
				<title>Yummies</title>
			</Head>
			<Component {...pageProps} />
		</>}
	</MainContext.Provider>
}