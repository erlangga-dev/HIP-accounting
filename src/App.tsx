/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Expense, Income, Project } from './types/finance';
import { ThemeColor } from './types/theme';
import {
  INITIAL_EXPENSES,
  INITIAL_INCOMES,
  INITIAL_PROJECTS,
} from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ExpenseInputView } from './components/ExpenseInputView';
import { ProjectManagementView } from './components/ProjectManagementView';
import { AddProjectModal } from './components/AddProjectModal';
import { AddIncomeModal } from './components/AddIncomeModal';
import { ReceiptModal } from './components/ReceiptModal';

export default function App() {
  // Navigation state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'expense' | 'projects'>('dashboard');

  // Month & Year state for dashboard reporting (defaults to Agustus 2026)
  const [selectedMonth, setSelectedMonth] = useState<number>(8);
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  // Pre-selected project ID when navigating from project list
  const [preSelectedProjectId, setPreSelectedProjectId] = useState<string | undefined>(undefined);

  // Theme color state with localStorage persistence
  const [themeColor, setThemeColor] = useState<ThemeColor>(() => {
    try {
      const saved = localStorage.getItem('fme_acc_theme');
      return (saved as ThemeColor) || 'amber';
    } catch {
      return 'amber';
    }
  });

  // Modal states
  const [isAddProjectOpen, setIsAddProjectOpen] = useState<boolean>(false);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState<boolean>(false);
  const [selectedReceiptExpense, setSelectedReceiptExpense] = useState<Expense | null>(null);

  // Data states with localStorage persistence
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('fme_acc_projects');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem('fme_acc_expenses');
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [incomes, setIncomes] = useState<Income[]>(() => {
    try {
      const saved = localStorage.getItem('fme_acc_incomes');
      return saved ? JSON.parse(saved) : INITIAL_INCOMES;
    } catch {
      return INITIAL_INCOMES;
    }
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('fme_acc_theme', themeColor);
    } catch (e) {
      console.error(e);
    }
  }, [themeColor]);

  useEffect(() => {
    try {
      localStorage.setItem('fme_acc_projects', JSON.stringify(projects));
    } catch (e) {
      console.error(e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('fme_acc_expenses', JSON.stringify(expenses));
    } catch (e) {
      console.error(e);
    }
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem('fme_acc_incomes', JSON.stringify(incomes));
    } catch (e) {
      console.error(e);
    }
  }, [incomes]);

  // Handlers
  const handleSaveExpense = (newExpData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...newExpData,
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const handleAddProject = (newProjData: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...newProjData,
      id: `prj-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [newProject, ...prev]);
  };

  const handleAddIncome = (newIncData: Omit<Income, 'id' | 'createdAt'>) => {
    const newIncome: Income = {
      ...newIncData,
      id: `inc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setIncomes((prev) => [newIncome, ...prev]);
  };

  const handleUpdateProjectStatus = (
    projectId: string,
    status: 'active' | 'completed' | 'on_hold'
  ) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status } : p))
    );
  };

  const handleNavigateToExpenseWithProject = (projectId?: string) => {
    setPreSelectedProjectId(projectId);
    setActiveTab('expense');
  };

  const handleQuickAddExpense = () => {
    setPreSelectedProjectId(undefined);
    setActiveTab('expense');
  };

  return (
    <div className="min-h-screen bg-zinc-100/70 text-zinc-900 flex flex-col antialiased">
      {/* Top Header & Mobile Bottom Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab !== 'expense') {
            setPreSelectedProjectId(undefined);
          }
          setActiveTab(tab);
        }}
        onQuickAddExpense={handleQuickAddExpense}
        themeColor={themeColor}
        setThemeColor={setThemeColor}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            expenses={expenses}
            incomes={incomes}
            projects={projects}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            setSelectedMonth={setSelectedMonth}
            setSelectedYear={setSelectedYear}
            onNavigateToExpense={handleNavigateToExpenseWithProject}
            onNavigateToProjects={() => setActiveTab('projects')}
            onOpenAddIncome={() => setIsAddIncomeOpen(true)}
            onViewReceipt={(exp) => setSelectedReceiptExpense(exp)}
            themeColor={themeColor}
          />
        )}

        {activeTab === 'expense' && (
          <ExpenseInputView
            projects={projects}
            preSelectedProjectId={preSelectedProjectId}
            onSaveExpense={handleSaveExpense}
            onNavigateToDashboard={() => setActiveTab('dashboard')}
            themeColor={themeColor}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectManagementView
            projects={projects}
            expenses={expenses}
            incomes={incomes}
            onOpenAddProject={() => setIsAddProjectOpen(true)}
            onNavigateToExpense={handleNavigateToExpenseWithProject}
            onUpdateProjectStatus={handleUpdateProjectStatus}
            themeColor={themeColor}
          />
        )}
      </main>

      {/* Modals */}
      <AddProjectModal
        isOpen={isAddProjectOpen}
        onClose={() => setIsAddProjectOpen(false)}
        onAddProject={handleAddProject}
      />

      <AddIncomeModal
        isOpen={isAddIncomeOpen}
        onClose={() => setIsAddIncomeOpen(false)}
        projects={projects}
        onAddIncome={handleAddIncome}
      />

      <ReceiptModal
        expense={selectedReceiptExpense}
        projects={projects}
        onClose={() => setSelectedReceiptExpense(null)}
      />
    </div>
  );
}
