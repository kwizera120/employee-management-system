import { Link } from 'react-router-dom';
import { CarFront, CircleDollarSign } from 'lucide-react';

function Logo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 group">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-secondary shadow-inner transition-transform group-hover:scale-105">
        <CarFront size={22} className="text-primary" />
        <div className="absolute -bottom-1 -right-1 rounded-lg bg-primary p-1 text-secondary shadow-md ring-2 ring-primary">
          <CircleDollarSign size={10} />
        </div>
      </div>
      <div className={compact ? 'hidden sm:block' : 'block'}>
        <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-secondary/60 leading-none mb-1">SmartPark</p>
        <h2 className="text-xl font-black tracking-tight text-secondary leading-none">EPMS</h2>
      </div>
    </Link>
  );
}

export default Logo;
