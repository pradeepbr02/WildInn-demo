import styles from './river-flight.module.css';

export function RiverFlight() {
  return (
    <div className={styles.flock} aria-hidden="true">
      {[0, 1, 2].map(bird => (
        <div className={styles.path} key={bird}>
          <div className={styles.bird}>
            <i className={styles.farWing} />
            <i className={styles.body} />
            <i className={styles.nearWing} />
          </div>
        </div>
      ))}
    </div>
  );
}
