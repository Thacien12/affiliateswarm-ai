import React from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Plus, Link as LinkIcon, ListVideo, Send } from 'lucide-react';

export function Dashboard() {
  const { getDashboardStats, agents } = useApp();
  const stats = getDashboardStats();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <div className="flex gap-3">
          <Link href="/campaigns/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2">
            <Plus size={16} /> New Campaign
          </Link>
          <Link href="/links" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 gap-2">
            <LinkIcon size={16} /> Generate Link
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${stats.estimatedRevenue.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.estimatedClicks}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.estimatedConversions}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Recent Agent Activity</h2>
          <div className="space-y-3">
            {agents.slice(0, 5).map(agent => (
              <Card key={agent.id} className="bg-card border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground">{agent.agentName}</div>
                    <div className="text-sm text-muted-foreground mt-1">{agent.lastTask}</div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${agent.status === 'completed' ? 'bg-success/20 text-success' : agent.status === 'running' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {agent.status}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/programs" className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors gap-3">
              <ListVideo size={24} className="text-primary" />
              <span className="font-medium">Programs</span>
            </Link>
            <Link href="/publishing" className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors gap-3">
              <Send size={24} className="text-primary" />
              <span className="font-medium">Publishing Queue</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}