
import { LucideIcon } from 'lucide-react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';

interface TontineCardProps {
  title: string;
  description: string;
  Icon: LucideIcon;
  color: string;
  features: string[];
}

export default function TontineCard({ title, description, Icon, color, features }: TontineCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Mouse position values with increased sensitivity
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Transform mouse position into rotation values with enhanced range
  const rotateX = useTransform(y, [-100, 100], [15, -15]);
  const rotateY = useTransform(x, [-100, 100], [-15, 15]);

  // Parallax effect values for different layers
  const backgroundY = useTransform(y, [-100, 100], [-20, 20]);
  const backgroundX = useTransform(x, [-100, 100], [-20, 20]);
  const iconZ = useTransform(y, [-100, 100], [30, 60]);
  const contentZ = useTransform(y, [-100, 100], [40, 80]);
  const buttonZ = useTransform(y, [-100, 100], [50, 100]);

  // Spring animations with optimized settings for smoother movement
  const springConfig = { damping: 15, stiffness: 150 };
  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);
  const springBackgroundY = useSpring(backgroundY, springConfig);
  const springBackgroundX = useSpring(backgroundX, springConfig);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate normalized mouse position relative to card center
    const mouseX = event.clientX - centerX;
    const mouseY = event.clientY - centerY;

    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    // Smooth reset animation
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={cardRef}
      className="relative perspective-1000 group"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="relative bg-white p-8 rounded-2xl shadow-xl transition-all duration-300 transform-gpu"
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Animated background layers */}
        <motion.div
          className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${color} opacity-5`}
          style={{
            x: springBackgroundX,
            y: springBackgroundY,
            transformStyle: "preserve-3d",
            translateZ: "-20px"
          }}
          animate={{
            opacity: isHovered ? 0.15 : 0.05,
            scale: isHovered ? 1.05 : 1,
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-2xl bg-white/50 backdrop-blur-sm"
          style={{
            transformStyle: "preserve-3d",
            translateZ: "-10px"
          }}
          animate={{
            opacity: isHovered ? 0.8 : 0,
          }}
        />

        {/* Floating icon with enhanced 3D effect */}
        <motion.div
          className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${color} bg-opacity-10
            shadow-lg`}
          animate={{
            scale: isHovered ? 1.15 : 1,
            rotateZ: isHovered ? [0, -10, 10, 0] : 0
          }}
          transition={{
            rotateZ: {
              repeat: Infinity,
              duration: 4,
              ease: "easeInOut"
            }
          }}
          style={{
            transformStyle: "preserve-3d",
            translateZ: iconZ
          }}
        >
          <Icon className={`h-8 w-8 ${color.split(' ')[0].replace('from-', 'text-')}`} />
        </motion.div>

        {/* Content with dynamic depth */}
        <motion.div
          style={{
            transformStyle: "preserve-3d",
            translateZ: contentZ
          }}
        >
          <motion.h3
            className="mt-6 text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
            animate={{
              y: isHovered ? -5 : 0
            }}
          >
            {title}
          </motion.h3>
          <motion.p
            className="mt-4 text-gray-600 leading-relaxed"
            animate={{
              y: isHovered ? -3 : 0
            }}
          >
            {description}
          </motion.p>
        </motion.div>

        {/* Features with staggered animation */}
        <motion.ul
          className="mt-8 space-y-4"
          style={{
            transformStyle: "preserve-3d",
            translateZ: contentZ
          }}
        >
          {features.map((feature, index) => (
            <motion.li
              key={index}
              className="flex items-center text-gray-600"
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <motion.div
                className="mr-3 p-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                animate={{
                  rotate: isHovered ? [0, 360] : 0,
                  scale: isHovered ? [1, 1.2, 1] : 1
                }}
                transition={{
                  duration: 1.5,
                  delay: index * 0.1,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              >
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
              <motion.span
                animate={{
                  x: isHovered ? 5 : 0
                }}
                transition={{ delay: index * 0.05 }}
              >
                {feature}
              </motion.span>
            </motion.li>
          ))}
        </motion.ul>

        {/* Interactive button with enhanced 3D effect */}
        <motion.button
          className={`mt-8 w-full py-3 px-6 rounded-xl bg-gradient-to-r ${color} text-white font-medium 
            shadow-lg overflow-hidden relative`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          style={{
            transformStyle: "preserve-3d",
            translateZ: buttonZ
          }}
        >
          <motion.span
            className="relative z-10 flex items-center justify-center"
            animate={{
              y: isHovered ? -2 : 0
            }}
          >
            {/* TODO */}
            Rejoindre maintenant
            <motion.svg
              className="ml-2 h-5 w-5"
              animate={{
                x: isHovered ? [0, 5, 0] : 0
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5
              }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </motion.svg>
          </motion.span>

          <AnimatePresence>
            {isHovered && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                exit={{ x: "100%" }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}