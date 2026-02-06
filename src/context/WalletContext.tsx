"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Transaction {
    id: string;
    type: 'deposit' | 'withdraw' | 'bet' | 'win';
    amount: number;
    date: Date;
    game?: string;
}

interface WalletContextType {
    balance: number;
    transactions: Transaction[];
    deposit: (amount: number) => void;
    withdraw: (amount: number) => boolean;
    updateBalance: (amount: number, type: 'bet' | 'win', game?: string) => void;
}

const WalletContext = createContext<WalletContextType>({
    balance: 0,
    transactions: [],
    deposit: () => { },
    withdraw: () => false,
    updateBalance: () => { },
});

export const useWallet = () => useContext(WalletContext);

export const WalletProvider = ({ children }: { children: React.ReactNode }) => {
    const [balance, setBalance] = useState(1000); // Initial mock balance
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    // Load balance from local storage on mount
    useEffect(() => {
        const storedBalance = localStorage.getItem('stake_balance');
        if (storedBalance) {
            setBalance(parseFloat(storedBalance));
        }
        const storedTransactions = localStorage.getItem('stake_transactions');
        if (storedTransactions) {
            setTransactions(JSON.parse(storedTransactions));
        }
    }, []);

    // Save balance to local storage on change
    useEffect(() => {
        localStorage.setItem('stake_balance', balance.toString());
        localStorage.setItem('stake_transactions', JSON.stringify(transactions));
    }, [balance, transactions]);

    const deposit = (amount: number) => {
        setBalance((prev) => prev + amount);
        addTransaction('deposit', amount);
    };

    const withdraw = (amount: number) => {
        if (balance >= amount) {
            setBalance((prev) => prev - amount);
            addTransaction('withdraw', -amount);
            return true;
        }
        return false;
    };

    const updateBalance = (amount: number, type: 'bet' | 'win', game?: string) => {
        if (type === 'bet') {
            setBalance((prev) => prev - amount);
            addTransaction('bet', -amount, game);
        } else {
            setBalance((prev) => prev + amount);
            addTransaction('win', amount, game);
        }
    };

    const addTransaction = (type: Transaction['type'], amount: number, game?: string) => {
        const newTransaction: Transaction = {
            id: Math.random().toString(36).substr(2, 9),
            type,
            amount,
            date: new Date(),
            game,
        };
        setTransactions((prev) => [newTransaction, ...prev]);
    };

    return (
        <WalletContext.Provider value={{ balance, transactions, deposit, withdraw, updateBalance }}>
            {children}
        </WalletContext.Provider>
    );
};
