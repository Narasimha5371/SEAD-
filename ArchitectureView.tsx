
import React from 'react';
import { Code, Server, Database } from 'lucide-react';

const ArchitectureView: React.FC = () => {
  const sqlSchema = `
-- PostgreSQL Schema for Smart Resource Allocation System

CREATE TYPE user_role AS ENUM ('HR', 'PM', 'EMPLOYEE');
CREATE TYPE project_status AS ENUM ('PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD');

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    domain_tags TEXT[] -- e.g., ARRAY['Frontend', 'React']
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    department_id UUID REFERENCES departments(id),
    current_workload INTEGER DEFAULT 0,
    skills TEXT[] DEFAULT '{}'
);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    required_skills TEXT[] NOT NULL,
    assigned_department_id UUID REFERENCES departments(id),
    deadline DATE NOT NULL,
    status project_status DEFAULT 'PLANNING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    project_id UUID REFERENCES projects(id),
    progress_status INTEGER CHECK (progress_status >= 0 AND progress_status <= 100),
    weekly_updates JSONB DEFAULT '[]',
    UNIQUE(user_id, project_id)
);
  `;

  const pythonLogic = `
# FastAPI Logic for AI Recommendation Endpoints
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI()

class ProjectReq(BaseModel):
    title: str
    description: str
    required_skills: List[str]

@app.post("/recommend/department")
async def recommend_department(project: ProjectReq, departments: List[dict]):
    # TF-IDF Cosine Similarity for keyword matching
    corpus = [project.description] + [" ".join(d['domain_tags']) for d in departments]
    vectorizer = TfidfVectorizer().fit_transform(corpus)
    vectors = vectorizer.toarray()
    
    similarities = cosine_similarity([vectors[0]], vectors[1:])[0]
    best_idx = np.argmax(similarities)
    return departments[best_idx]

@app.post("/recommend/employees")
async def recommend_employees(project: ProjectReq, employees: List[dict]):
    recommendations = []
    
    for emp in employees:
        # Constraint 1: Filter out employees with >= 2 active projects
        if emp['current_workload'] >= 2:
            continue
            
        # Constraint 2: Calculate Fit Score (Skill Overlap)
        overlap = set(project.required_skills) & set(emp['skills'])
        fit_score = len(overlap) / len(project.required_skills) if project.required_skills else 0
        
        recommendations.append({
            "user_id": emp['id'],
            "fit_score": fit_score,
            "workload": emp['current_workload']
        })
    
    # Constraint 3: Sort by Fit Score (desc), then workload (asc)
    recommendations.sort(key=lambda x: (-x['fit_score'], x['workload']))
    return recommendations[:5]
  `;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold mb-2">System Architecture</h2>
        <p className="text-slate-500">Detailed implementation spec for the Smart Resource Allocation System.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-4 text-indigo-600">
            <Database className="w-5 h-5" />
            <h3 className="font-bold">PostgreSQL Schema</h3>
          </div>
          <pre className="text-xs bg-slate-900 text-slate-300 p-4 rounded-xl overflow-auto max-h-[400px]">
            <code>{sqlSchema}</code>
          </pre>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-4 text-emerald-600">
            <Server className="w-5 h-5" />
            <h3 className="font-bold">FastAPI Recommendation Logic</h3>
          </div>
          <pre className="text-xs bg-slate-900 text-slate-300 p-4 rounded-xl overflow-auto max-h-[400px]">
            <code>{pythonLogic}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureView;
