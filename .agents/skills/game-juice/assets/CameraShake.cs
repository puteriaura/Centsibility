using System.Collections;
using UnityEngine;

/// <summary>
/// Simple procedural camera shake for high-impact moments (hard landings,
/// taking damage, explosions). Not covered in the source material this
/// skill was built from, but a standard, very cheap complement to the six
/// juice pillars. Attach to the camera itself (or an empty parent of it,
/// if something else already drives the camera's local position) and call
/// Shake() from any script.
/// </summary>
public class CameraShake : MonoBehaviour
{
    [SerializeField] private float defaultDuration = 0.2f;
    [SerializeField] private float defaultMagnitude = 0.15f;

    private Vector3 originalLocalPos;
    private Coroutine running;

    private void Awake()
    {
        originalLocalPos = transform.localPosition;
    }

    /// <summary>Shake using the default duration/magnitude set in the Inspector.</summary>
    public void Shake() => Shake(defaultDuration, defaultMagnitude);

    /// <summary>Shake with a specific duration (seconds) and magnitude (world units).</summary>
    public void Shake(float duration, float magnitude)
    {
        if (running != null)
        {
            StopCoroutine(running);
            transform.localPosition = originalLocalPos;
        }
        running = StartCoroutine(ShakeRoutine(duration, magnitude));
    }

    private IEnumerator ShakeRoutine(float duration, float magnitude)
    {
        float elapsed = 0f;
        while (elapsed < duration)
        {
            elapsed += Time.deltaTime;
            float damper = 1f - Mathf.Clamp01(elapsed / duration); // ease out
            float x = (Random.value * 2f - 1f) * magnitude * damper;
            float y = (Random.value * 2f - 1f) * magnitude * damper;
            transform.localPosition = originalLocalPos + new Vector3(x, y, 0f);
            yield return null;
        }

        transform.localPosition = originalLocalPos;
        running = null;
    }
}
