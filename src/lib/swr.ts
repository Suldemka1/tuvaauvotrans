import { useEffect, useRef, useState } from "react";

type SWROptions = {
	revalidateOnFocus?: boolean;
	keepPreviousData?: boolean;
	shouldRetryOnError?: boolean;
};

type SWRResponse<Data = any, Error = any> = {
	data: Data | undefined;
	error: Error | undefined;
	isLoading: boolean;
	mutate: (next?: Data | Promise<Data>) => Promise<Data | undefined>;
};

/**
 * Легковесный shim useSWR для окружения без установленного пакета swr.
 * Поддерживает базовые сценарии: загрузка по key/fetcher, мутирование данных,
 * опциональное сохранение предыдущих данных.
 */
export default function useSWR<Data = any, Error = any>(
	key: string | string[] | null | undefined,
	fetcher?: () => Promise<Data>,
	options?: SWROptions
): SWRResponse<Data, Error> {
	const [data, setData] = useState<Data | undefined>(undefined);
	const [error, setError] = useState<Error | undefined>(undefined);
	const [isLoading, setIsLoading] = useState<boolean>(!!key);
	const keyRef = useRef<string | string[] | null | undefined>(key);
	const serializedKey = Array.isArray(key) ? JSON.stringify(key) : key ?? null;

	useEffect(() => {
		if (!serializedKey || !fetcher) {
			setIsLoading(false);
			return;
		}

		let cancelled = false;
		keyRef.current = key;

		const run = async () => {
			try {
				if (!options?.keepPreviousData) setData(undefined);
				setIsLoading(true);
				const result = await fetcher();
				if (cancelled) return;
				setData(result);
				setError(undefined);
			} catch (e: any) {
				if (cancelled) return;
				setError(e);
				if (options?.shouldRetryOnError) {
					setTimeout(run, 1000);
				}
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		};

		run();
		return () => {
			cancelled = true;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [serializedKey]);

	const mutate = async (next?: Data | Promise<Data>) => {
		if (next === undefined && fetcher && keyRef.current) {
			setIsLoading(true);
			try {
				const result = await fetcher();
				setData(result);
				return result;
			} catch (e: any) {
				setError(e);
				throw e;
			} finally {
				setIsLoading(false);
			}
		}

		try {
			const resolved = await next;
			setData(resolved);
			return resolved;
		} catch (e: any) {
			setError(e);
			throw e;
		}
	};

	return { data, error, isLoading, mutate };
}
