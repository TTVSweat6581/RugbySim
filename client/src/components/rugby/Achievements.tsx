import { useRugby } from "../../lib/stores/useRugby";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}

export function Achievements() {
  const { playerStats, homeScore, awayScore } = useRugby();
  
  const achievements: Achievement[] = [
    {
      id: 'first-try',
      title: 'First Try',
      description: 'Score your first try',
      icon: '🏉',
      unlocked: playerStats.tries >= 1,
      progress: Math.min(playerStats.tries, 1),
      maxProgress: 1
    },
    {
      id: 'hat-trick',
      title: 'Hat Trick Hero',
      description: 'Score 3 tries in a single match',
      icon: '🎩',
      unlocked: playerStats.tries >= 3,
      progress: Math.min(playerStats.tries, 3),
      maxProgress: 3
    },
    {
      id: 'kick-master',
      title: 'Kick Master',
      description: 'Make 10 successful kicks',
      icon: '🦵',
      unlocked: playerStats.kicks >= 10,
      progress: Math.min(playerStats.kicks, 10),
      maxProgress: 10
    },
    {
      id: 'pass-master',
      title: 'Pass Master',
      description: 'Complete 20 passes',
      icon: '✋',
      unlocked: playerStats.passes >= 20,
      progress: Math.min(playerStats.passes, 20),
      maxProgress: 20
    },
    {
      id: 'tackling-machine',
      title: 'Tackling Machine',
      description: 'Make 15 tackles',
      icon: '💪',
      unlocked: playerStats.tackles >= 15,
      progress: Math.min(playerStats.tackles, 15),
      maxProgress: 15
    },
    {
      id: 'comeback-kid',
      title: 'Comeback Kid',
      description: 'Win after being behind by 10+ points',
      icon: '🔄',
      unlocked: false, // Would need match history tracking
      progress: 0,
      maxProgress: 1
    },
    {
      id: 'perfect-game',
      title: 'Perfect Game',
      description: 'Win without conceding any points',
      icon: '💎',
      unlocked: homeScore > 0 && awayScore === 0,
      progress: homeScore > 0 && awayScore === 0 ? 1 : 0,
      maxProgress: 1
    },
    {
      id: 'rugby-legend',
      title: 'Rugby Legend',
      description: 'Score 50 total tries',
      icon: '👑',
      unlocked: playerStats.tries >= 50,
      progress: Math.min(playerStats.tries, 50),
      maxProgress: 50
    }
  ];

  // Only show achievements during gameplay
  if (homeScore === 0 && awayScore === 0 && playerStats.tries === 0) return null;

  return (
    <div className="fixed top-4 right-20 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm max-w-xs">
      <div className="text-lg font-bold mb-3 text-yellow-400">🏆 ACHIEVEMENTS</div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {achievements.map(achievement => (
          <div 
            key={achievement.id}
            className={`p-2 rounded ${achievement.unlocked ? 'bg-green-600/30' : 'bg-gray-600/30'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{achievement.icon}</span>
              <span className={`text-sm font-bold ${achievement.unlocked ? 'text-yellow-400' : 'text-gray-400'}`}>
                {achievement.title}
              </span>
            </div>
            <div className="text-xs text-gray-300 mb-1">
              {achievement.description}
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1">
              <div 
                className={`h-1 rounded-full ${achievement.unlocked ? 'bg-green-500' : 'bg-blue-500'}`}
                style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
              />
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {achievement.progress}/{achievement.maxProgress}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}