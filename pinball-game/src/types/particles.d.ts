declare module 'particles.js' {
  interface ParticlesOptions {
    particles?: {
      number?: {
        value?: number;
        density?: {
          enable?: boolean;
          value_area?: number;
        };
      };
      color?: {
        value?: string | string[];
      };
      shape?: {
        type?: 'circle' | 'edge' | 'triangle' | 'polygon' | 'star';
        stroke?: {
          width?: number;
          color?: string;
        };
        polygon?: {
          nb_sides?: number;
        };
        image?: {
          src?: string;
          width?: number;
          height?: number;
        };
      };
      opacity?: {
        value?: number;
        random?: boolean;
        anim?: {
          enable?: boolean;
          speed?: number;
          opacity_min?: number;
          sync?: boolean;
        };
      };
      size?: {
        value?: number;
        random?: boolean;
        anim?: {
          enable?: boolean;
          speed?: number;
          size_min?: number;
          sync?: boolean;
        };
      };
      line_linked?: {
        enable?: boolean;
        distance?: number;
        color?: string;
        opacity?: number;
        width?: number;
      };
      move?: {
        enable?: boolean;
        speed?: number;
        direction?: 'none' | 'top' | 'top-right' | 'right' | 'bottom-right' | 'bottom' | 'bottom-left' | 'left' | 'top-left';
        random?: boolean;
        straight?: boolean;
        out_mode?: 'out' | 'bounce';
        bounce?: boolean;
        attract?: {
          enable?: boolean;
          rotateX?: number;
          rotateY?: number;
        };
      };
    };
    interactivity?: {
      detect_on?: 'canvas' | 'window';
      events?: {
        onhover?: {
          enable?: boolean;
          mode?: 'grab' | 'bubble' | 'repulse' | 'none';
        };
        onclick?: {
          enable?: boolean;
          mode?: 'push' | 'remove' | 'bubble' | 'repulse' | 'none';
        };
        resize?: boolean;
      };
      modes?: {
        grab?: {
          distance?: number;
          line_linked?: {
            opacity?: number;
          };
        };
        bubble?: {
          distance?: number;
          size?: number;
          duration?: number;
          opacity?: number;
          speed?: number;
        };
        repulse?: {
          distance?: number;
          duration?: number;
        };
        push?: {
          particles_nb?: number;
        };
        remove?: {
          particles_nb?: number;
        };
      };
    };
    retina_detect?: boolean;
  }

  function particlesJS(tagId: string, options?: ParticlesOptions): void;

  export default particlesJS;
}