import {
  PropsWithChildren,
  useMemo,
  useState,
} from "react";
import Loading from "../components/Loading";
import { LoadingContext } from "./loadingContext";
import { returnTarget } from "../utils/returnNav";

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  const [isLoading, setIsLoading] = useState(returnTarget === null);
  const [loading, setLoading] = useState(0);

  const value = useMemo(
    () => ({
      isLoading,
      setIsLoading,
      setLoading,
    }),
    [isLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {isLoading && <Loading percent={loading} />}
      <main className="main-body">{children}</main>
    </LoadingContext.Provider>
  );
};
