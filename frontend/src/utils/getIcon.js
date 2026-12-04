import {
  Code, Code2, Terminal, Server, Database, Cloud, Cpu, Layers, Package, Settings, Wrench,
  Palette, PenTool, Paintbrush, Layout, Smartphone, Monitor, Globe, Wifi, Shield, Lock,
  Zap, Rocket, Sparkles, Star, Award, Target, TrendingUp, BarChart3, PieChart,
  Brain, Bot, Lightbulb, Workflow, BadgeCheck,
  Briefcase, Building2, GraduationCap, Users, MessageSquare, Mail, Phone, MapPin,
  Calendar, Clock, FileText, Search, Camera, Video, Music, Book, Newspaper,
  ShoppingCart, CreditCard, Heart, FolderGit2,
} from 'lucide-react'

// Icons selectable for Services and About info cards, stored in the database
// by name (e.g. "Code"). Listed explicitly — rather than `import * from
// 'lucide-react'` — so only these ~60 icons end up in the public bundle instead
// of all ~1,500 (that wildcard import alone was ~700 KB).
// To offer another icon: import it above and add it here (names: lucide.dev/icons).
export const ICONS = {
  Code, Code2, Terminal, Server, Database, Cloud, Cpu, Layers, Package, Settings, Wrench,
  Palette, PenTool, Paintbrush, Layout, Smartphone, Monitor, Globe, Wifi, Shield, Lock,
  Zap, Rocket, Sparkles, Star, Award, Target, TrendingUp, BarChart3, PieChart,
  Brain, Bot, Lightbulb, Workflow, BadgeCheck,
  Briefcase, Building2, GraduationCap, Users, MessageSquare, Mail, Phone, MapPin,
  Calendar, Clock, FileText, Search, Camera, Video, Music, Book, Newspaper,
  ShoppingCart, CreditCard, Heart, FolderGit2,
}

// Falls back to a generic icon if the stored name isn't in the list above.
export const getIcon = (name) => ICONS[name] || Sparkles
